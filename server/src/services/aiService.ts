import { GoogleGenAI } from "@google/genai";
import { EvaluateAnswerResult, GeneratedQuestionResult, GeneratedSummaryResult, IQuestion } from "../types";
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

const wait = (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

// Detects temporary Gemini 503/429 overload errors so we can retry automatically
const isTransientOverloadError = (error: unknown): boolean => {
  const text = error instanceof Error ? error.message.toLowerCase() : "";
  return (
    text.includes("503") ||
    text.includes("429") ||
    text.includes("unavailable") ||
    text.includes("overloaded") ||
    text.includes("high demand")
  );
};

// Shared helper to call Gemini in JSON mode with automatic retries on temporary overload
const callGeminiJson = async (prompt: string, failureMessage: string): Promise<unknown> => {
  const { apiKey, model } = getGeminiConfig();
  const ai = new GoogleGenAI({ apiKey });
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    let caughtError: unknown = null;

    const response = await ai.models
      .generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      })
      .catch((error: unknown) => {
        caughtError = error;
        return null;
      });

    if (response) {
      const rawText = response.text;
      if (!rawText) {
        throw new ApiError(502, "AI returned an empty response. Please try again.");
      }
      return parseJsonSafely(rawText);
    }

    const details = caughtError instanceof Error ? caughtError.message : "Unknown AI error";
    console.error(`Gemini API error (attempt ${attempt}/${maxAttempts}):`, details);

    if (isTransientOverloadError(caughtError)) {
      if (attempt < maxAttempts) {
        // Wait briefly before retrying so temporary traffic spikes can clear
        await wait(attempt * 1000);
        continue;
      }
      throw new ApiError(
        503,
        "Gemini is temporarily busy due to high demand. Please try again in a few seconds."
      );
    }

    throw new ApiError(502, failureMessage);
  }

  throw new ApiError(502, failureMessage);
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

// Validates that the parsed JSON matches { score: number, feedback: string }
const isEvaluateAnswerResult = (value: unknown): value is EvaluateAnswerResult => {
  return (
    typeof value === "object" &&
    value !== null &&
    "score" in value &&
    "feedback" in value &&
    typeof value.score === "number" &&
    !Number.isNaN(value.score) &&
    typeof value.feedback === "string" &&
    value.feedback.trim().length > 0
  );
};

// Validates that the parsed JSON matches { summary: string }
const isGeneratedSummaryResult = (value: unknown): value is GeneratedSummaryResult => {
  return (
    typeof value === "object" &&
    value !== null &&
    "summary" in value &&
    typeof value.summary === "string" &&
    value.summary.trim().length > 0
  );
};

// Generates one concise interview question tailored to the role, level, and prior questions
export const generateQuestion = async (
  role: string,
  level: string,
  previousQuestions: string[]
): Promise<GeneratedQuestionResult> => {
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

  const parsed = await callGeminiJson(
    prompt,
    "Could not generate an interview question right now. Please try again."
  );

  if (!isGeneratedQuestionResult(parsed)) {
    throw new ApiError(502, "AI response did not contain a valid question. Please try again.");
  }

  return { question: parsed.question.trim() };
};

// Evaluates a candidate's answer and returns a 0-10 score with 2-4 short sentences of feedback
export const evaluateAnswer = async (
  role: string,
  level: string,
  question: string,
  answer: string
): Promise<EvaluateAnswerResult> => {
  // An empty answer receives 0 immediately without spending an AI call
  if (answer.trim().length === 0) {
    return {
      score: 0,
      feedback: "No answer was provided. Try sharing your reasoning or key concepts next time.",
    };
  }

  const prompt = [
    `You are evaluating a "${level}" "${role}" candidate's interview answer.`,
    `Question: ${question}`,
    `Candidate's Answer: ${answer.trim()}`,
    "Score the answer from 0 to 10 (whole number).",
    "Write 2 to 4 short sentences of feedback covering: what was good, what was missing, and one tip to improve.",
    'Reply in valid JSON ONLY with this exact shape: {"score": 7, "feedback": "your feedback here"}',
  ].join("\n\n");

  const parsed = await callGeminiJson(
    prompt,
    "Could not evaluate your answer right now. Please try again."
  );

  if (!isEvaluateAnswerResult(parsed)) {
    throw new ApiError(502, "AI response did not contain valid feedback. Please try again.");
  }

  const clampedScore = Math.min(10, Math.max(0, Math.round(parsed.score)));

  return {
    score: clampedScore,
    feedback: parsed.feedback.trim(),
  };
};

// Generates an overall 3-5 sentence summary of strengths and next study topics
export const generateSummary = async (
  role: string,
  level: string,
  questions: IQuestion[]
): Promise<GeneratedSummaryResult> => {
  const transcript = questions
    .map((q, index) => {
      const answerText = q.answer && q.answer.trim().length > 0 ? q.answer : "(No answer)";
      const scoreText = q.score !== undefined ? `${q.score}/10` : "N/A";
      return `Q${index + 1}: ${q.question}\nAnswer: ${answerText}\nScore: ${scoreText}`;
    })
    .join("\n\n");

  const prompt = [
    `You just completed a 5-question mock interview for a "${level}" "${role}" candidate.`,
    `Here are the questions, answers, and scores:\n\n${transcript}`,
    "Write a helpful 3 to 5 sentence summary highlighting the candidate's strengths and what they should study next.",
    'Reply in valid JSON ONLY with this exact shape: {"summary": "your summary here"}',
  ].join("\n\n");

  const parsed = await callGeminiJson(
    prompt,
    "Could not generate the final interview summary right now. Please try again."
  );

  if (!isGeneratedSummaryResult(parsed)) {
    throw new ApiError(502, "AI response did not contain a valid summary. Please try again.");
  }

  return { summary: parsed.summary.trim() };
};
