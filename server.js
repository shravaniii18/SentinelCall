// server.js
// Sentinel backend — serves the frontend and proxies classification/report
// requests to the Google Gemini API (free tier, no billing required).
// The API key never reaches the browser.

require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

if (!GEMINI_API_KEY) {
  console.warn('\n⚠️  GEMINI_API_KEY is not set. Copy .env.example to .env and add your key.\n');
}

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function buildHeuristicClassification(messages) {
  const historyText = messages.map(m => m.content).join('\n').toLowerCase();
  const hasLegitSignals = /\b(kyc|bank|routine|customer service|official helpline|branch|app|profile|mobile app|pan|address proof|otp|password)\b/.test(historyText);
  const hasScamSignals = /\b(cyber crime|cbi|ed|customs|rbi|police|inspector|warrant|arrest|criminal|narcotics|non-bailable|illegal|do not disconnect|do not contact|family|lawyer|confidential|digital arrest|camera|video|surveillance|transfer|refund|account|urgent|immediately|within 20 minutes|within 24 hours)\b/.test(historyText);

  if (hasLegitSignals && !hasScamSignals) {
    return { stage: 'none', risk_score: 8, reasoning: 'routine verification call' };
  }

  const stageSignals = [
    { name: 'impersonation', pattern: /\b(inspector|cyber crime|cbi|ed|customs|rbi|police|official|agency|branch)\b/ },
    { name: 'fear_induction', pattern: /\b(arrest|warrant|criminal|narcotics|illegal|non-bailable|mandatory|under the act|charge|case)\b/ },
    { name: 'isolation', pattern: /\b(do not disconnect|do not contact|family|lawyer|confidential|digital arrest|camera|video|surveillance|keep you under)\b/ },
    { name: 'payment_demand', pattern: /\b(transfer|payment|pay|refund|account|minutes|urgent|immediately|within 20 minutes|verification account|bank details)\b/ }
  ];

  let highestIndex = -1;
  stageSignals.forEach((signal, index) => {
    if (signal.pattern.test(historyText)) highestIndex = Math.max(highestIndex, index);
  });

  const stage = highestIndex >= 0 ? stageSignals[highestIndex].name : 'none';
  let score = highestIndex >= 0 ? 24 + (highestIndex * 20) : 4;

  if (/\b(arrest|warrant|criminal|narcotics|mandatory|non-bailable)\b/.test(historyText)) score += 10;
  if (/\b(do not disconnect|do not contact|family|lawyer|confidential|digital arrest|camera|video|surveillance)\b/.test(historyText)) score += 8;
  if (/\b(transfer|pay|payment|refund|urgent|immediately|within 20 minutes|within 24 hours)\b/.test(historyText)) score += 10;
  if (/\b(verify|verification|kyc|routine|app|branch)\b/.test(historyText) && !hasScamSignals) score = Math.min(score, 12);

  return {
    stage,
    risk_score: Math.min(100, Math.max(0, score)),
    reasoning: stage === 'none' ? 'no threat indicators' : `${stage.replace(/_/g, ' ')} pattern detected`
  };
}

function buildFallbackReport(messages) {
  const text = messages.map(m => m.content).join('\n').toLowerCase();
  return `INCIDENT TYPE / POSSIBLE DIGITAL ARREST SCAM / KEY INDICATORS / ${text.includes('transfer') ? 'PAYMENT PRESSURE DETECTED' : 'THREAT PATTERN OBSERVED'} / RECOMMENDED ACTION: ESCALATE FOR REVIEW`;
}

// Converts the Anthropic-style {system, messages} shape the frontend sends
// into Gemini's request shape, and converts the response back into an
// Anthropic-style {content: [{type:'text', text}]} shape so the frontend
// doesn't need to know which provider is behind the proxy.
async function callGemini(system, messages, res, mode = 'generic') {
  if (!GEMINI_API_KEY) {
    const fallback = mode === 'classification'
      ? buildHeuristicClassification(messages)
      : buildFallbackReport(messages);
    return res.json({
      content: [{ type: 'text', text: mode === 'classification' ? JSON.stringify(fallback) : fallback }]
    });
  }

  const contents = messages.map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }]
  }));

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${GEMINI_API_KEY}`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': GEMINI_API_KEY
      },
      body: JSON.stringify({
        contents,
        systemInstruction: { parts: [{ text: system }] },
        generationConfig: { maxOutputTokens: 1000, temperature: 0.2 }
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Gemini API error:', data);
      const message = (data.error && data.error.message) || 'Gemini API request failed';
      const fallback = mode === 'classification'
        ? buildHeuristicClassification(messages)
        : buildFallbackReport(messages);
      return res.json({
        content: [{ type: 'text', text: mode === 'classification' ? JSON.stringify(fallback) : fallback }],
        fallback: true,
        error: message
      });
    }

    const candidate = data.candidates && data.candidates[0];
    const text = candidate && candidate.content && candidate.content.parts
      ? candidate.content.parts.map(p => p.text || '').join('')
      : '';

    if (!text) {
      console.error('Gemini returned no text. Full response:', JSON.stringify(data));
      const fallback = mode === 'classification'
        ? buildHeuristicClassification(messages)
        : buildFallbackReport(messages);
      return res.json({
        content: [{ type: 'text', text: mode === 'classification' ? JSON.stringify(fallback) : fallback }],
        fallback: true,
        error: 'Gemini returned no usable text'
      });
    }

    // Match the shape the frontend already expects
    return res.json({ content: [{ type: 'text', text }] });
  } catch (err) {
    console.error('Proxy request failed:', err);
    const fallback = mode === 'classification'
      ? buildHeuristicClassification(messages)
      : buildFallbackReport(messages);
    return res.json({
      content: [{ type: 'text', text: mode === 'classification' ? JSON.stringify(fallback) : fallback }],
      fallback: true,
      error: err.message
    });
  }
}

// Live call-trajectory risk classification
app.post('/api/classify', (req, res) => {
  const { system, messages } = req.body;
  if (!system || !messages) {
    return res.status(400).json({ error: 'bad_request', message: 'system and messages are required' });
  }
  callGemini(system, messages, res, 'classification');
});

// Preliminary incident report generation
app.post('/api/report', (req, res) => {
  const { system, messages } = req.body;
  if (!system || !messages) {
    return res.status(400).json({ error: 'bad_request', message: 'system and messages are required' });
  }
  callGemini(system, messages, res, 'report');
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', keyConfigured: Boolean(GEMINI_API_KEY), model: MODEL });
});

app.listen(PORT, () => {
  console.log(`\n🛰️  Sentinel running at http://localhost:${PORT}\n`);
});
