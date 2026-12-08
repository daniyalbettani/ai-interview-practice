import path from "path";
import dotenv from "dotenv";
import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import { connectDB } from "./config/db";
import authRoutes from "./routes/authRoutes";
import interviewRoutes from "./routes/interviewRoutes";
import { ApiError } from "./utils/ApiError";

// Load variables from server/.env regardless of the working directory
dotenv.config({ path: path.resolve(__dirname, "../.env") });

// Read environment variables in one place so missing config fails fast at startup
const port = process.env.PORT || "5000";
// Strip any trailing slash so CORS matches the browser's Origin header exactly
const clientUrl = (process.env.CLIENT_URL || "http://localhost:5173").replace(/\/+$/, "");
const mongoUri = process.env.MONGO_URI;
const jwtSecret = process.env.JWT_SECRET;
const geminiApiKey = process.env.GEMINI_API_KEY;
const geminiModel = process.env.GEMINI_MODEL;

if (!mongoUri) {
  console.error("Missing required environment variable: MONGO_URI");
  process.exit(1);
}

if (!jwtSecret) {
  console.error("Missing required environment variable: JWT_SECRET");
  process.exit(1);
}

if (!geminiApiKey) {
  console.error("Missing required environment variable: GEMINI_API_KEY");
  process.exit(1);
}

if (!geminiModel) {
  console.error("Missing required environment variable: GEMINI_MODEL");
  process.exit(1);
}

const app = express();

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((url) => url.trim().replace(/\/+$/, ""));

app.use(cors({ origin: allowedOrigins }));

// Parse incoming JSON request bodies
app.use(express.json());

// Basic route to confirm the server is alive
app.get("/", (_req: Request, res: Response): void => {
  res.status(200).send("API is running");
});

// Auth routes (register and login)
app.use("/api/auth", authRoutes);

// Protected interview routes
app.use("/api/interviews", interviewRoutes);

// Global error-handling middleware so ApiError instances return consistent JSON
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction): void => {
  if (err instanceof ApiError) {
    res.status(err.statusCode).json({
      success: false,
      statusCode: err.statusCode,
      message: err.message,
    });
    return;
  }

  const message = err instanceof Error ? err.message : "Internal server error";
  console.error("Unexpected error:", message);
  res.status(500).json({
    success: false,
    statusCode: 500,
    message: "Internal server error",
  });
});

const startServer = async (): Promise<void> => {
  // Connect to MongoDB before listening so incoming requests never hit an uninitialized DB
  await connectDB(mongoUri);

  app.listen(port, (): void => {
    console.log(`Server is running on port ${port}`);
  });
};

void startServer();
