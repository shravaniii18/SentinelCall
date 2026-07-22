# Sentinel — Real-Time Digital Arrest Scam Interceptor

**ET AI Hackathon 2026 — Problem Statement 6: AI for Digital Public Safety**

Sentinel detects "digital arrest" scam calls in real time — not by classifying a single
message as scam/not-scam, but by tracking the **trajectory of a live call** through a
four-stage escalation funnel that every digital arrest scam follows:

```
IMPERSONATION  →  FEAR INDUCTION  →  ISOLATION  →  PAYMENT DEMAND
```

Most scam detectors score isolated sentences and fail because individual lines in a scam
call often sound completely ordinary. Sentinel scores the **pattern of escalation across
the whole conversation**, which is what actually distinguishes a scam call from a
legitimate one — and raises an alert with enough lead time to intervene before money moves.

## What it does

1. Streams a live call transcript (simulated for this prototype; designed to plug into a
   real telecom/call-center audio pipeline via ASR in production).
2. After every caller utterance, sends the conversation-so-far to Claude with the 4-stage
   taxonomy and gets back: current stage reached, a cumulative risk score (0–100), and a
   short rationale.
3. Visualizes the escalation live — a risk gauge and a lit-up stage pipeline.
4. When risk crosses the threshold (75/100), automatically:
   - Fires an intervention alert
   - Drafts a preliminary incident report (MHA Cybercrime Cell format) live via the LLM
   - Simulates dispatch to the cybercrime cell and flagging the number to the telecom
     provider
5. Includes a legitimate-call scenario (bank KYC call) run through the identical engine to
   demonstrate the model isn't just keyword-matching on words like "verification" or "bank."

## Why this approach (the judging-criteria argument)

| Criterion | How Sentinel addresses it |
|---|---|
| **Innovation (25%)** | Trajectory/stage-based classification instead of single-utterance classification — models the scam as a process, matching how these scams actually work operationally. |
| **Business Impact (25%)** | Directly targets the ₹1,776 crore lost to digital arrest scams in 9 months (MHA, 2024). Every session intercepted before the payment-demand stage is money that never leaves the victim's account. |
| **Technical Excellence (20%)** | Real live LLM inference per turn, structured JSON contracts between frontend/model, a server-side proxy so no key/credentials are exposed client-side. |
| **Scalability (15%)** | Stateless per-call scoring means this can run across thousands of concurrent sessions; the same engine works for text (WhatsApp/SMS scam scripts) with no architecture change. |
| **User Experience (15%)** | Built for a control-room operator, not a data scientist — status at a glance, one-look risk state, auto-generated paperwork so the human doesn't have to write it under time pressure. |

## Architecture

```
Browser (public/index.html)
   │  live transcript UI, risk gauge, stage pipeline
   │  POST /api/classify   POST /api/report
   ▼
Node/Express server (server.js)
   │  holds GEMINI_API_KEY server-side only
   │  translates requests to/from Gemini's API shape
   ▼
Google Gemini API (gemini-2.5-flash, free tier)
   │  returns stage + risk_score + reasoning (classify)
   │  returns drafted incident report (report)
```

In production, the "Browser transcript" step would be replaced by a real-time ASR feed
from telecom call monitoring infrastructure or a bank/telco fraud desk integration — the
scoring engine and API contract stay identical. The proxy layer also means the underlying
model provider can be swapped (Gemini, Claude, or a self-hosted model) without touching the
frontend at all — the frontend only ever talks to `/api/classify` and `/api/report`.

## Running it locally

```bash
git clone <this-repo>
cd sentinel-digital-arrest-interceptor
npm install
cp .env.example .env
# get a free key at https://aistudio.google.com/app/apikey (no credit card needed)
# then edit .env and paste it in as GEMINI_API_KEY
npm start
```

Then open **http://localhost:3000** and click "Run: Live Digital Arrest Call" or
"Run: Legitimate KYC Call."

## Project structure

```
sentinel-digital-arrest-interceptor/
├── server.js           # Express server + Anthropic API proxy
├── package.json
├── .env.example         # copy to .env, never commit the real key
├── public/
│   └── index.html       # full frontend: UI, transcript sim, risk engine calls
└── README.md
```

## Known limitations (prototype scope — say this out loud to judges before they ask)

- Call transcripts are pre-scripted for the demo, not live ASR — the classification engine
  itself is real and would work identically on a live ASR feed.
- Risk threshold (75/100) is a fixed constant here; production would tune it against a
  labeled dataset and allow per-deployment calibration.
- No persistence layer yet — session stats reset on page reload. A production version would
  log to a database for the aggregate dashboard and fraud-network graph (see roadmap).

## Roadmap (if continued past the hackathon)

- Real ASR integration for live call audio
- Fraud-network graph linking repeat scammer numbers/scripts across sessions
- Multi-language support for regional-language scam scripts
- SOAR-style auto-dispatch integration with actual NCRB/MHA reporting APIs
