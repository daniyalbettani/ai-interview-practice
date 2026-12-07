import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { AuthRequest } from "../types";
import { ApiError } from "../utils/ApiError";

// Protects private routes by checking the Bearer JWT in the Authorization header
export const protect = (req: Request, _res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    next(new ApiError(401, "Not authorized: no token provided"));
    return;
  }

  const token = authHeader.split(" ")[1];
  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    next(new ApiError(500, "Server configuration error: JWT_SECRET is missing"));
    return;
  }

  // Use callback verification so invalid tokens pass straight to error middleware without try/catch
  jwt.verify(token, jwtSecret, (err, decoded) => {
    if (err || !decoded || typeof decoded === "string" || typeof decoded.id !== "string") {
      next(new ApiError(401, "Not authorized: invalid or expired token"));
      return;
    }

    (req as AuthRequest).user = { id: decoded.id };
    next();
  });
};
