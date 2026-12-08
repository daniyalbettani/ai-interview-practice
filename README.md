# AI Interview Practice App

A full-stack TypeScript web app where students practise job interviews with an AI interviewer powered by Google Gemini. Pick a target role and experience level, answer 5 questions by **typing** or **speaking** (browser Web Speech API), receive instant scores (0–10) and feedback on each answer, and review your final summary and past interviews.

---

## Features

- **Authentication**: Register and log in with email & password (`bcrypt` + JWT).
- **AI Mock Interviews**: Choose a role (e.g. *MERN Developer*, *Frontend Developer*) and level (*Beginner*, *Intermediate*).
- **5-Question Flow**: Gemini generates one question at a time, evaluates each answer with a 0–10 score + 2–4 sentence feedback, and generates a final summary out of 50.
- **Voice Input & Output (Browser-Only)**:
  - **Speech-to-Text**: Click **Speak Answer** to dictate your answer into the editable text box (hidden automatically if the browser doesn't support `SpeechRecognition`).
  - **Text-to-Speech**: Questions are read aloud automatically using `speechSynthesis`, with **Replay Question** and **Mute / Unmute** controls.
- **History**: Browse past interviews and inspect every question, answer, score, feedback, and summary.

---

## Tech Stack

- **Frontend**: React, TypeScript (strict), Vite, React Router, Tailwind CSS, Axios (`client/`)
- **Backend**: Node.js, Express, TypeScript (strict), Mongoose, JWT, bcrypt, dotenv, cors (`server/`)
- **Database**: MongoDB Atlas
- **AI**: Google Gemini API (`@google/genai`, called server-side only)
- **Voice**: Browser Web Speech API (`SpeechRecognition` & `speechSynthesis`)

---

## Folder Structure

```text
ai-interview-practice/
├── server/
│   ├── src/
│   │   ├── config/db.ts
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/aiService.ts
│   │   ├── types/index.ts
│   │   ├── utils/
│   │   └── server.ts
│   ├── .env.example
│   ├── tsconfig.json
│   └── package.json
└── client/
    ├── src/
    │   ├── api/axios.ts
    │   ├── components/
    │   ├── context/AuthContext.tsx
    │   ├── hooks/
    │   ├── pages/
    │   ├── types/
    │   ├── App.tsx
    │   └── main.tsx
    ├── .env.example
    ├── vercel.json
    ├── tsconfig.json
    └── package.json
```

---

## Local Setup

### 1. Clone and install dependencies

```bash
# Backend
cd server
npm install

# Frontend (in a second terminal)
cd client
npm install
```

### 2. Configure environment variables

Copy `server/.env.example` to `server/.env` and fill in your values:

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_long_random_secret
GEMINI_API_KEY=your_google_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
CLIENT_URL=http://localhost:5173
```

*(Optional)* Copy `client/.env.example` to `client/.env` if your backend runs on a non-default URL:

```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Run in development

```bash
# Terminal 1 — Backend (http://localhost:5000)
cd server
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd client
npm run dev
```

### 4. Typecheck & Build

```bash
# Backend
cd server
npm run typecheck
npm run build

# Frontend
cd client
npm run typecheck
npm run build
```

---

## Screenshots

> Add your screenshots to a `docs/screenshots/` folder and update the paths below.

| Login & Register | Dashboard |
|---|---|
| ![Login Page](docs/screenshots/login.png) | ![Dashboard](docs/screenshots/dashboard.png) |

| Active Interview (Text & Voice) | Final Result (Score / 50) |
|---|---|
| ![Interview Page](docs/screenshots/interview.png) | ![Result Page](docs/screenshots/result.png) |

| Interview History |
|---|
| ![History Page](docs/screenshots/history.png) |
