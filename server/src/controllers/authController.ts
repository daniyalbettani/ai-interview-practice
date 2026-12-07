import bcrypt from "bcrypt";
import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { User } from "../models/User";
import { AuthPayload, LoginBody, RegisterBody } from "../types";
import { ApiError } from "../utils/ApiError";
import { ApiResponse } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler";

// Helper to create a signed JWT containing only the user's database ID
const signToken = (userId: string): string => {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    throw new ApiError(500, "Server configuration error: JWT_SECRET is missing");
  }

  return jwt.sign({ id: userId }, jwtSecret, { expiresIn: "7d" });
};

// POST /api/auth/register — Creates a new user account and returns a JWT
export const register = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const body = req.body as Partial<RegisterBody>;
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!name || !email || !password) {
    throw new ApiError(400, "Name, email, and password are required");
  }

  if (password.length < 6) {
    throw new ApiError(400, "Password must be at least 6 characters");
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, "An account with this email already exists");
  }

  // Hash the plain password before saving so the raw password is never stored
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email,
    password: hashedPassword,
  });

  const token = signToken(user._id.toString());
  const payload: AuthPayload = {
    token,
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
    },
  };

  res.status(201).json(new ApiResponse<AuthPayload>(201, payload, "Account created successfully"));
});

// POST /api/auth/login — Verifies credentials and returns a JWT
export const login = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const body = req.body as Partial<LoginBody>;
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    throw new ApiError(400, "Email and password are required");
  }

  const user = await User.findOne({ email });
  if (!user) {
    // Use a generic message so attackers cannot tell whether the email exists
    throw new ApiError(401, "Invalid email or password");
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid email or password");
  }

  const token = signToken(user._id.toString());
  const payload: AuthPayload = {
    token,
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
    },
  };

  res.status(200).json(new ApiResponse<AuthPayload>(200, payload, "Login successful"));
});
