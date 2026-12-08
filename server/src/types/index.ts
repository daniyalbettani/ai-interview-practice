import { Request } from "express";
import { Types } from "mongoose";

// Describes whether an interview answer was typed or spoken
export type AnsweredBy = "text" | "voice";

// Describes the lifecycle status of an interview session
export type InterviewStatus = "in-progress" | "completed";

// Describes one question, user answer, and AI evaluation inside an interview
export interface IQuestion {
  question: string;
  answer?: string;
  answeredBy?: AnsweredBy;
  score?: number; // 0-10
  feedback?: string;
}

// Describes a user document stored in MongoDB
export interface IUser {
  name: string;
  email: string;
  password: string; // bcrypt hash
}

// Describes an interview document stored in MongoDB
export interface IInterview {
  user: Types.ObjectId;
  role: string;
  level: string;
  questions: IQuestion[];
  totalScore: number;
  summary?: string;
  status: InterviewStatus;
}

// Describes an Express request after the JWT auth middleware attaches the user's id
export interface AuthRequest extends Request {
  user?: { id: string };
}

// Describes the expected request body when registering a new account
export interface RegisterBody {
  name: string;
  email: string;
  password: string;
}

// Describes the expected request body when logging in
export interface LoginBody {
  email: string;
  password: string;
}

// Describes the expected request body when starting a new interview
export interface StartInterviewBody {
  role: string;
  level: string;
}

// Describes the expected request body when submitting an answer to a question
export interface SubmitAnswerBody {
  answer: string;
  answeredBy: AnsweredBy;
}

// Describes the JSON shape returned by aiService.generateQuestion
export interface GeneratedQuestionResult {
  question: string;
}

// Describes the JSON shape returned by aiService.evaluateAnswer
export interface EvaluateAnswerResult {
  score: number;
  feedback: string;
}

// Describes the JSON shape returned by aiService.generateSummary
export interface GeneratedSummaryResult {
  summary: string;
}

// Describes the safe user data returned to the client (never includes the password)
export interface UserPayload {
  id: string;
  name: string;
  email: string;
}

// Describes the data returned by both register and login endpoints
export interface AuthPayload {
  token: string;
  user: UserPayload;
}
