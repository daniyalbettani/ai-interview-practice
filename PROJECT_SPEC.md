# AI Interview Practice App — Project Spec (TypeScript)

## 1. What the app does
Students practise a job interview with an AI interviewer. The user picks a role and a level, the AI asks 5 questions one by one, the user answers by typing OR by speaking, and the AI gives a score (0–10) and feedback for each answer, then a final summary. Past interviews are saved in a history page.

## 2. Features
Core (text):
1. Register and log in (email + password, JWT).
2. Start an interview: choose role (e.g. "MERN Developer", "Frontend Developer") and level ("Beginner", "Intermediate").
3. AI asks one question at a time (5 questions per interview).
4. User types the answer.
5. AI returns score (0–10), what was good, what was missing.
6. Final result page (total score out of 50 + summary) and a history page.

Voice (added after text works):
1. Mic button: speech-to-text fills the answer box (user can edit before submitting).
2. Questions are read aloud with text-to-speech, with a replay / mute button.

Voice runs only in the browser. The backend always receives plain text.

## 3. User flow
1. Log in → Dashboard.
2. Pick role + level → "Start Interview" → POST /api/interviews/start → first question shown.
3. User answers (typed or spoken) → POST /api/interviews/:id/answer → score + feedback shown, next question shown.
4. After question 5 → POST /api/interviews/:id/finish → Result page.
5. History page lists past interviews; clicking one shows all questions, answers and feedback.

## 4. Tech stack
| Part | Technology |
|---|---|
| Language | TypeScript (strict mode) for backend and frontend |
| Frontend | React + TypeScript (Vite "react-ts" template), React Router, Tailwind CSS, Axios |
| Backend | Node.js + TypeScript, Express |
| Database | MongoDB Atlas + Mongoose |
| Auth | jsonwebtoken (JWT), bcrypt |
| AI | Google Gemini API (official `@google/genai` package), server side only |
| Voice | Web Speech API: `SpeechRecognition` (speech-to-text), `speechSynthesis` (text-to-speech) |
| Backend dev tools | typescript, tsx (run + watch TS), @types/node, @types/express, @types/jsonwebtoken, @types/bcrypt, @types/cors |
| Helpers | dotenv, cors |

## 5. Architecture
React (browser) ⇄ Express server ⇄ MongoDB Atlas
                       ⇄ Gemini API
- React talks only to Express (via Axios, JWT in the Authorization header).
- Only Express talks to MongoDB and Gemini. The Gemini key lives in server/.env.
- Web Speech API runs inside the browser next to React.

## 6. Folder structure
```
ai-interview-practice/
├── AGENTS.md
├── PROJECT_SPEC.md
├── server/
│   ├── src/
│   │   ├── config/db.ts
│   │   ├── models/User.ts
│   │   ├── models/Interview.ts
│   │   ├── routes/authRoutes.ts
│   │   ├── routes/interviewRoutes.ts
│   │   ├── controllers/authController.ts
│   │   ├── controllers/interviewController.ts
│   │   ├── middleware/authMiddleware.ts
│   │   ├── services/aiService.ts
│   │   ├── types/index.ts          (IUser, IInterview, IQuestion, AuthRequest, AI result types)
│   │   └── server.ts
│   ├── dist/                       (compiled output, not committed)
│   ├── .env                        (not committed)
│   ├── .env.example
│   ├── tsconfig.json
│   └── package.json
└── client/
    ├── src/
    │   ├── api/axios.ts
    │   ├── types/index.ts          (User, Interview, Question, API response types)
    │   ├── types/speech.d.ts       (types for the Web Speech API)
    │   ├── context/AuthContext.tsx
    │   ├── hooks/useSpeechToText.ts
    │   ├── hooks/useTextToSpeech.ts
    │   ├── components/Navbar.tsx
    │   ├── components/QuestionCard.tsx
    │   ├── components/AnswerBox.tsx
    │   ├── components/FeedbackCard.tsx
    │   ├── pages/Login.tsx
    │   ├── pages/Register.tsx
    │   ├── pages/Dashboard.tsx
    │   ├── pages/InterviewPage.tsx
    │   ├── pages/ResultPage.tsx
    │   ├── pages/HistoryPage.tsx
    │   ├── App.tsx
    │   └── main.tsx
    ├── tsconfig.json
    └── package.json
```

## 7. Scripts
server/package.json:
- `dev`: `tsx watch src/server.ts`
- `build`: `tsc`
- `start`: `node dist/server.js`
- `typecheck`: `tsc --noEmit`

client/package.json: Vite's default `dev` and `build`, plus `typecheck`: `tsc --noEmit` (or `tsc -b --noEmit` if the template uses project references).

## 8. Environment variables (server/.env)
```
PORT=5000
MONGO_URI=
JWT_SECRET=
GEMINI_API_KEY=
GEMINI_MODEL=
CLIENT_URL=http://localhost:5173
```
GEMINI_MODEL holds the model name so it can change without code changes (use a current fast "Flash" model).
Read these in one place and stop the server with a clear message if a required one is missing.

## 9. Shared types (server/src/types/index.ts — the client has matching types)
```ts
export type AnsweredBy = "text" | "voice";
export type InterviewStatus = "in-progress" | "completed";

export interface IQuestion {
  question: string;
  answer?: string;
  answeredBy?: AnsweredBy;
  score?: number;      // 0–10
  feedback?: string;
}

export interface IUser {
  name: string;
  email: string;
  password: string;    // bcrypt hash
}

export interface IInterview {
  user: Types.ObjectId;
  role: string;
  level: string;
  questions: IQuestion[];
  totalScore: number;
  summary?: string;
  status: InterviewStatus;
}

// Express request after the JWT middleware has run
export interface AuthRequest extends Request {
  user?: { id: string };
}
```

## 10. Database models
User: name (required), email (required, unique, lowercase), password (required, bcrypt hash), timestamps. Typed with IUser.

Interview: user (ObjectId → User, required), role, level, questions (IQuestion[]), totalScore (default 0), summary, status (default "in-progress"), timestamps. Typed with IInterview.

## 11. API routes
| Method | Route | Auth | Does |
|---|---|---|---|
| POST | /api/auth/register | No | Create user, return token + user (no password) |
| POST | /api/auth/login | No | Check email + password, return token + user |
| POST | /api/interviews/start | Yes | Body {role, level}. Create interview, ask AI for question 1, return interview |
| POST | /api/interviews/:id/answer | Yes | Body {answer, answeredBy}. Save answer, get score + feedback, add next question if fewer than 5, return interview |
| POST | /api/interviews/:id/finish | Yes | Get AI summary, set totalScore + status "completed", return interview |
| GET | /api/interviews | Yes | List the user's interviews (newest first) |
| GET | /api/interviews/:id | Yes | One interview with all questions |

Every request body has a TypeScript type. Every interview route checks that the interview belongs to req.user.

## 12. AI behaviour (server/src/services/aiService.ts)
Three typed functions:
- `generateQuestion(role: string, level: string, previousQuestions: string[]): Promise<{ question: string }>`
- `evaluateAnswer(role: string, level: string, question: string, answer: string): Promise<{ score: number; feedback: string }>` — score 0–10, feedback 2–4 short sentences: what was good, what was missing, one tip.
- `generateSummary(role: string, level: string, questions: IQuestion[]): Promise<{ summary: string }>` — 3–5 sentences on strengths and what to study next.

Ask Gemini to reply in JSON only. Parse the reply as `unknown`, then check its shape before using it (never trust it blindly). If parsing fails or the API errors, return a friendly error instead of crashing. An empty answer gets score 0 without calling the AI.

## 13. Voice behaviour (frontend only)
- `types/speech.d.ts`: TypeScript does not fully describe the Web Speech recognition API, so declare the small types needed for `window.SpeechRecognition` and `window.webkitSpeechRecognition`.
- `useSpeechToText(): { isSupported: boolean; isListening: boolean; transcript: string; error: string | null; start: () => void; stop: () => void }`. Language "en-US".
- If SpeechRecognition is not supported (e.g. Firefox), hide the mic button; typing still works.
- If mic permission is denied, show: "Please allow the microphone, or type your answer."
- Spoken text goes into the same answer box; submitting sends answeredBy "voice".
- `useTextToSpeech(): { speak: (text: string) => void; stop: () => void; isMuted: boolean; toggleMute: () => void }`.

## 14. Build phases (one at a time)
1. Setup: folders, TypeScript config (strict) for both, packages, MongoDB connection, "API is running" route, React + TS app showing a home page, .env.example, .gitignore, typecheck scripts.
2. Auth: types, User model, register/login, JWT middleware, Login/Register pages, AuthContext, protected routes.
3. First AI call: aiService.generateQuestion + Interview model + /start route + Dashboard form + show the first question.
4. Answer + feedback: evaluateAnswer + /answer route + AnswerBox + FeedbackCard.
5. Full interview: 5 questions, /finish route, Result page.
6. History: list + detail pages.
7. Voice input: speech types + useSpeechToText + mic button.
8. Voice output: useTextToSpeech + replay/mute.
9. Polish + deploy: loading states, errors, responsive design, README; frontend on Vercel, backend on Render (build with `tsc`, start with `node dist/server.js`).

Every phase ends with `npm run typecheck` passing in both folders.
