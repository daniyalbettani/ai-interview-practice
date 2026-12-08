import { Request, Response } from "express";
import mongoose from "mongoose";
import { Interview } from "../models/Interview";
import { evaluateAnswer, generateQuestion, generateSummary } from "../services/aiService";
import { AuthRequest, StartInterviewBody, SubmitAnswerBody } from "../types";
import { ApiError } from "../utils/ApiError";
import { ApiResponse } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler";

const MAX_QUESTIONS = 5;

// POST /api/interviews/start — Creates an interview and asks AI for question 1
export const startInterview = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const authReq = req as AuthRequest;
  const userId = authReq.user?.id;

  if (!userId) {
    throw new ApiError(401, "Not authorized");
  }

  const body = req.body as Partial<StartInterviewBody>;
  const role = typeof body.role === "string" ? body.role.trim() : "";
  const level = typeof body.level === "string" ? body.level.trim() : "";

  if (!role || !level) {
    throw new ApiError(400, "Role and level are required");
  }

  // Ask Gemini for the first question before saving so we never store an empty interview
  const { question } = await generateQuestion(role, level, []);

  const interview = await Interview.create({
    user: userId,
    role,
    level,
    questions: [{ question }],
    totalScore: 0,
    status: "in-progress",
  });

  res
    .status(201)
    .json(new ApiResponse(201, interview, "Interview started successfully"));
});

// POST /api/interviews/:id/answer — Evaluates the current answer and adds the next question if fewer than 5
export const submitAnswer = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const authReq = req as AuthRequest;
  const userId = authReq.user?.id;

  if (!userId) {
    throw new ApiError(401, "Not authorized");
  }

  const idParam = req.params.id;
  const interviewId = typeof idParam === "string" ? idParam : "";
  if (!mongoose.isValidObjectId(interviewId)) {
    throw new ApiError(400, "Invalid interview ID");
  }

  const body = req.body as Partial<SubmitAnswerBody>;
  const answer = typeof body.answer === "string" ? body.answer.trim() : "";
  const answeredBy = body.answeredBy === "voice" || body.answeredBy === "text" ? body.answeredBy : null;

  if (!answeredBy) {
    throw new ApiError(400, 'answeredBy must be "text" or "voice"');
  }

  const interview = await Interview.findById(interviewId);
  if (!interview) {
    throw new ApiError(404, "Interview not found");
  }

  // Ensure users can only submit answers to their own interviews
  if (interview.user.toString() !== userId) {
    throw new ApiError(403, "You do not have permission to access this interview");
  }

  if (interview.status === "completed") {
    throw new ApiError(400, "This interview is already completed");
  }

  const currentQuestion = interview.questions[interview.questions.length - 1];
  if (!currentQuestion || currentQuestion.answer !== undefined) {
    throw new ApiError(400, "No pending question found for this interview");
  }

  const evaluation = await evaluateAnswer(
    interview.role,
    interview.level,
    currentQuestion.question,
    answer
  );

  currentQuestion.answer = answer;
  currentQuestion.answeredBy = answeredBy;
  currentQuestion.score = evaluation.score;
  currentQuestion.feedback = evaluation.feedback;

  // Generate the next question until the interview reaches 5 questions
  if (interview.questions.length < MAX_QUESTIONS) {
    const previousQuestions = interview.questions.map((q) => q.question);
    const next = await generateQuestion(interview.role, interview.level, previousQuestions);
    interview.questions.push({ question: next.question });
  }

  await interview.save();

  res
    .status(200)
    .json(new ApiResponse(200, interview, "Answer evaluated successfully"));
});

// POST /api/interviews/:id/finish — Calculates total score, generates AI summary, and marks completed
export const finishInterview = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const authReq = req as AuthRequest;
  const userId = authReq.user?.id;

  if (!userId) {
    throw new ApiError(401, "Not authorized");
  }

  const idParam = req.params.id;
  const interviewId = typeof idParam === "string" ? idParam : "";
  if (!mongoose.isValidObjectId(interviewId)) {
    throw new ApiError(400, "Invalid interview ID");
  }

  const interview = await Interview.findById(interviewId);
  if (!interview) {
    throw new ApiError(404, "Interview not found");
  }

  // Ensure users can only finish their own interviews
  if (interview.user.toString() !== userId) {
    throw new ApiError(403, "You do not have permission to access this interview");
  }

  // Return existing result if already completed so duplicate clicks don't re-call Gemini
  if (interview.status === "completed") {
    res
      .status(200)
      .json(new ApiResponse(200, interview, "Interview already completed"));
    return;
  }

  const allAnswered =
    interview.questions.length === MAX_QUESTIONS &&
    interview.questions.every((q) => q.answer !== undefined && q.score !== undefined);

  if (!allAnswered) {
    throw new ApiError(400, `Please answer all ${MAX_QUESTIONS} questions before finishing`);
  }

  const totalScore = interview.questions.reduce((sum, q) => sum + (q.score ?? 0), 0);
  const { summary } = await generateSummary(interview.role, interview.level, interview.questions);

  interview.totalScore = totalScore;
  interview.summary = summary;
  interview.status = "completed";

  await interview.save();

  res
    .status(200)
    .json(new ApiResponse(200, interview, "Interview completed successfully"));
});

// GET /api/interviews — Lists all interviews belonging to the logged-in user (newest first)
export const getMyInterviews = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const authReq = req as AuthRequest;
  const userId = authReq.user?.id;

  if (!userId) {
    throw new ApiError(401, "Not authorized");
  }

  const interviews = await Interview.find({ user: userId }).sort({ createdAt: -1 });

  res
    .status(200)
    .json(new ApiResponse(200, interviews, "Interviews fetched successfully"));
});

// GET /api/interviews/:id — Fetches one interview with all questions if it belongs to the user
export const getInterviewById = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const authReq = req as AuthRequest;
  const userId = authReq.user?.id;

  if (!userId) {
    throw new ApiError(401, "Not authorized");
  }

  const idParam = req.params.id;
  const interviewId = typeof idParam === "string" ? idParam : "";
  if (!mongoose.isValidObjectId(interviewId)) {
    throw new ApiError(400, "Invalid interview ID");
  }

  const interview = await Interview.findById(interviewId);
  if (!interview) {
    throw new ApiError(404, "Interview not found");
  }

  // Ensure users can only view their own interviews
  if (interview.user.toString() !== userId) {
    throw new ApiError(403, "You do not have permission to access this interview");
  }

  res
    .status(200)
    .json(new ApiResponse(200, interview, "Interview fetched successfully"));
});
