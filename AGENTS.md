# Rules for the AI Interview Practice App

## About me
- I am a beginner in JavaScript, TypeScript, Node.js, Express and React.
- Explain every file you create in simple words, and keep the code easy to read.
- Add short comments in the code that explain WHY, not just what.
- When you write a type or interface, explain in one simple sentence what it describes.

## Always read the spec first
- Before every task, read `PROJECT_SPEC.md` in the project root.
- Follow its folder structure, types, database models and API routes exactly.
- If the spec and my prompt disagree, stop and ask me.

## Work in small steps
- Do ONLY the phase I ask for. Never start the next phase on your own.
- Show an implementation plan first and wait for my approval.
- At the end, list every file you created or changed and tell me how to test it.
- Before saying a phase is done, run the type check for both `server` and `client` and fix every error.

## Tech stack (do not change without asking)
- Language: TypeScript everywhere (backend and frontend). No plain `.js` files for app code.
- Frontend: React + TypeScript (Vite), React Router, Tailwind CSS, Axios — in `client/`
- Backend: Node.js + TypeScript, Express, Mongoose, JWT (jsonwebtoken), bcrypt, dotenv, cors — in `server/`
- Backend dev tooling: `typescript`, `tsx` (runs and watches TypeScript in development), and the needed `@types/*` packages
- Database: MongoDB Atlas
- AI: Google Gemini API (`@google/genai`), called ONLY from `server/src/services/aiService.ts`
- Voice: the browser's Web Speech API (SpeechRecognition + speechSynthesis), frontend only

## TypeScript rules
- Use `"strict": true` in every `tsconfig.json`.
- Do not use `any`. If a type is truly unknown, use `unknown` and check it.
- Use `.ts` for logic files and `.tsx` for React components.
- Put shared data shapes (User, Interview, Question, API responses) in `types` files, as in the spec, and reuse them.
- Type every function's parameters and return value, every Mongoose model, every Express request body, and every React component's props.
- Add `npm run typecheck` (runs `tsc --noEmit`) in both `server` and `client`.

## Security (never break these)
- Never put API keys, passwords or database links in code. Read them from `server/.env`.
- Never print or show the contents of `.env`. Create `server/.env.example` with empty values instead.
- Add `.env`, `node_modules` and `dist` to `.gitignore`.
- The Gemini API key must never reach the React app.
- Hash passwords with bcrypt. Protect every interview route with the JWT middleware and check the interview belongs to the logged-in user.

## Code style
- Use async/await with try/catch, and send clear error messages as JSON.
- Keep routes, controllers, models, services and types in separate files, as in the spec.
- Ask before installing any package that is not listed above.
