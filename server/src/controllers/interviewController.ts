import { Request, Response } from "express";
import { Interview } from "../models/Interview";
import { generateQuestion } from "../services/aiService";
import { AuthRequest, StartInterviewBody } from "../types";
import { ApiError } from "../utils/ApiError";
import { ApiResponse } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler";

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
