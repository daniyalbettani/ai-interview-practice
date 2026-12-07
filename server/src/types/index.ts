import { Request } from "express";

// Describes a user document stored in MongoDB
export interface IUser {
  name: string;
  email: string;
  password: string; // bcrypt hash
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
