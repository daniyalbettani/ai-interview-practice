import { GoogleGenAI } from "@google/genai";
import { GeneratedQuestionResult } from "../types";
import { ApiError } from "../utils/ApiError";

// Reads Gemini config at call time so missing env values fail with a clear error
const getGeminiConfig = (): { apiKey: string; model: string } => {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL;

  if (!apiKey || !model) {
    throw new ApiError(500, "Server configuration error: Gemini API settings are missing");
  }

  return { apiKey, model };
};

// Safely parses JSON text as unknown without using try/catch
const parseJsonSafely = async (rawText: string): Promise<unknown> => {
  // Strip optional markdown code fences in case the model wraps JSON in ```json ... ```
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");

  return Promise.resolve()
    .then(() => JSON.parse(cleaned) as unknown)
    .catch(() => {
      throw new ApiError(502, "AI returned an invalid response. Please try again.");
    });
};

// Validates that the parsed JSON matches { question: string }
const isGeneratedQuestionResult = (value: unknown): value is GeneratedQuestionResult => {
  return (
    typeof value === "object" &&
    value !== null &&
    "question" in value &&
    typeof value.question === "string" &&
    value.question.trim().length > 0
  );
};

// Generates one concise interview question tailored to the role, level, and prior questions
export const generateQuestion = async (
  role: string,
  level: string,
  previousQuestions: string[]
): Promise<GeneratedQuestionResult> => {
  const { apiKey, model } = getGeminiConfig();
  const ai = new GoogleGenAI({ apiKey });

  const previousList =
    previousQuestions.length > 0
      ? `Avoid repeating these previously asked questions:\n- ${previousQuestions.join("\n- ")}`
      : "This is the very first question of the interview.";

  const prompt = [
    `You are a technical interviewer conducting a mock job interview for a "${role}" at the "${level}" level.`,
    previousList,
    "Ask ONE clear, practical interview question suitable for that role and level.",
    'Reply in valid JSON ONLY with this exact shape: {"question": "your question here"}',
  ].join("\n\n");

  const response = await ai.models
    .generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    })
    .catch((error: unknown) => {
      const details = error instanceof Error ? error.message : "Unknown AI error";
      console.error("Gemini generateQuestion error:", details);
      throw new ApiError(502, "Could not generate an interview question right now. Please try again.");
    });

  const rawText = response.text;
  if (!rawText) {
    throw new ApiError(502, "AI returned an empty response. Please try again.");
  }

  const parsed = await parseJsonSafely(rawText);
  if (!isGeneratedQuestionResult(parsed)) {
    throw new ApiError(502, "AI response did not contain a valid question. Please try again.");
  }

  return { question: parsed.question.trim() };
};
