# 🛡️ SentinelCall – AI Powered Real-Time Digital Arrest Scam Interceptor

> **ET AI Hackathon 2026**
>
> **Problem Statement 6:** AI for Digital Public Safety – Defeating Counterfeiting, Fraud & Digital Arrest Scams

---

## 📌 Overview

SentinelCall is an AI-powered real-time scam detection system designed to identify **Digital Arrest scams** while a phone conversation is still in progress.

Unlike conventional spam detection systems that rely on caller identification or keyword matching, SentinelCall continuously analyzes the **entire conversation**, detects behavioural manipulation patterns, estimates a dynamic risk score, and warns users before financial loss occurs.

The system models Digital Arrest scams as a **four-stage psychological attack**, allowing early intervention before the victim reaches the payment stage.

---

# 🚨 Problem Statement

Digital Arrest scams have become one of the fastest-growing cyber frauds in India. Fraudsters impersonate police officers, cybercrime officials, customs officers, or government agencies to create fear and pressure victims into transferring money.

Existing spam detection systems cannot understand live conversations or identify psychological manipulation, making early scam detection extremely difficult.

SentinelCall addresses this challenge by continuously monitoring conversations and identifying scam trajectories in real time.

---

# 🎯 Objectives

- Detect Digital Arrest scams in real time
- Analyse conversational behaviour using AI
- Continuously estimate scam probability
- Warn users before financial loss occurs
- Generate preliminary cybercrime incident reports
- Improve public digital safety through explainable AI

---

# 💡 Key Features

- ✅ Real-time conversation monitoring
- ✅ AI-assisted scam detection
- ✅ Dynamic Compound Risk Score (0–100)
- ✅ Four-stage scam trajectory detection
- ✅ Explainable AI reasoning
- ✅ Automatic incident report generation
- ✅ Interactive cyber-security dashboard
- ✅ Risk gauge visualization
- ✅ Scam stage pipeline
- ✅ Legitimate call verification scenario

---

# 🧠 Scam Detection Methodology

Instead of classifying individual sentences, SentinelCall analyses the **entire progression of a conversation**.

Every Digital Arrest scam generally follows a predictable behavioural sequence.

```
IMPERSONATION
        ↓
FEAR INDUCTION
        ↓
ISOLATION
        ↓
PAYMENT DEMAND
```

Each stage contributes additional evidence, allowing the system to continuously update the overall risk score.

---

# 🏗️ System Architecture

```
Incoming Phone Call
        │
        ▼
 Speech-to-Text / Transcript
        │
        ▼
 Transcript Preprocessing
        │
        ├──────────────┐
        ▼              ▼
 Rule-Based Engine   AI Analysis Engine
        │              │
        └──────┬───────┘
               ▼
      Trajectory Risk Engine
               ▼
      Compound Risk Score
               ▼
      Dashboard & Alerts
               ▼
 Incident Report Generation
```

---

# ⚙️ Workflow

1. User receives a phone call.
2. Conversation transcript is generated.
3. Transcript is preprocessed.
4. Rule Engine detects scam indicators.
5. AI analyses conversational intent.
6. Risk Engine computes a compound risk score.
7. Dashboard updates in real time.
8. If risk exceeds the threshold, an alert is triggered.
9. An incident report is automatically generated.

---

# 🛠️ Technology Stack

## Frontend
- HTML5
- CSS3
- JavaScript

## Backend
- Node.js
- Express.js

## Artificial Intelligence
- Google Gemini API

## Communication
- REST APIs

---

# 📂 Project Structure

```
SentinelCall/

├── public/
│   └── index.html
│
├── server.js
├── package.json
├── README.md
├── .env.example
└── .gitignore
```

---

# 🚀 Installation

## Clone Repository

```bash
git clone https://github.com/yourusername/SentinelCall.git
cd SentinelCall
```

## Install Dependencies

```bash
npm install
```

## Configure Environment Variables

Copy the example environment file.

```bash
cp .env.example .env
```

Generate a free Gemini API key:

https://aistudio.google.com/app/apikey

Update the `.env` file:

```env
GEMINI_API_KEY=YOUR_API_KEY
```

## Start the Application

```bash
npm start
```

Open:

```
http://localhost:3000
```

---

# 📊 Screenshots

<img width="938" height="472" alt="Screenshot 2026-07-22 214343" src="https://github.com/user-attachments/assets/90c41c69-0a8a-48da-a217-290081c9e37d" />
<img width="926" height="254" alt="Screenshot 2026-07-22 214428" src="https://github.com/user-attachments/assets/f409982f-a5ff-48cf-9c7c-b3ce879ba61f" />



# 📈 Advantages

- Real-time scam detection
- Conversation-aware AI
- Explainable decision making
- Dynamic risk estimation
- Early warning before payment
- Easy deployment
- Modular architecture
- Scalable backend

---

# ⚠️ Current Prototype Limitations

- Demo uses simulated call transcripts.
- Live speech-to-text integration is not yet implemented.
- Risk threshold is fixed.
- Session data is not permanently stored.
- Requires an internet connection to access the Gemini API.

---

# 🔮 Future Enhancements

- Real-time Speech-to-Text integration
- Multilingual scam detection
- Voice emotion analysis
- Deepfake voice detection
- Android application
- Telecom operator integration
- Cybercrime reporting integration
- Cloud deployment
- Offline AI inference

---

# 🎯 Business Impact

Digital Arrest scams cause significant financial losses and emotional distress by exploiting fear and authority. SentinelCall enables early detection during live conversations, helping users avoid fraudulent payments before they occur.

The solution is designed to support future integration with telecom providers, banks, and cybercrime monitoring systems, making it a scalable approach for enhancing digital public safety.

---

# 📚 References

- Google Gemini API Documentation
- Node.js Documentation
- Express.js Documentation
- RBI Cyber Safety Guidelines
- National Cyber Crime Reporting Portal
- OWASP Social Engineering Prevention Guide
- 
---

⭐ If you found this project interesting, consider giving the repository a star!
