// Describes the logged-in user's public profile stored on the client
export interface User {
  id: string;
  name: string;
  email: string;
}

// Describes the data returned inside a successful register or login response
export interface AuthPayload {
  token: string;
  user: User;
}

// Describes whether an interview answer was typed or spoken
export type AnsweredBy = "text" | "voice";

// Describes the lifecycle status of an interview session
export type InterviewStatus = "in-progress" | "completed";

// Describes one question, user answer, and AI evaluation inside an interview
export interface Question {
  question: string;
  answer?: string;
  answeredBy?: AnsweredBy;
  score?: number;
  feedback?: string;
}

// Describes a full interview session returned by the backend
export interface Interview {
  _id: string;
  user: string;
  role: string;
  level: string;
  questions: Question[];
  totalScore: number;
  summary?: string;
  status: InterviewStatus;
  createdAt?: string;
  updatedAt?: string;
}

// Describes the form values sent to POST /api/interviews/start
export interface StartInterviewInput {
  role: string;
  level: string;
}

// Describes the payload sent to POST /api/interviews/:id/answer
export interface SubmitAnswerInput {
  answer: string;
  answeredBy: AnsweredBy;
}

// Describes the standard JSON wrapper returned by the backend ApiResponse class
export interface ApiResponse<T> {
  statusCode: number;
  data: T;
  message: string;
  success: boolean;
}

// Describes the error JSON returned by the backend ApiError handler
export interface ApiErrorResponse {
  success: boolean;
  statusCode?: number;
  message: string;
}

// Describes the form values sent to POST /api/auth/register
export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

// Describes the form values sent to POST /api/auth/login
export interface LoginInput {
  email: string;
  password: string;
}
