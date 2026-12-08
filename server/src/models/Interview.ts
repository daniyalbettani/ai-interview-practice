import mongoose, { Model, Schema } from "mongoose";
import { IInterview, IQuestion } from "../types";

// Sub-schema for each question and its optional answer/feedback
const questionSchema = new Schema<IQuestion>(
  {
    question: {
      type: String,
      required: [true, "Question text is required"],
    },
    answer: {
      type: String,
    },
    answeredBy: {
      type: String,
      enum: ["text", "voice"],
    },
    score: {
      type: Number,
      min: 0,
      max: 10,
    },
    feedback: {
      type: String,
    },
  },
  { _id: false }
);

const interviewSchema = new Schema<IInterview>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"],
    },
    role: {
      type: String,
      required: [true, "Role is required"],
      trim: true,
    },
    level: {
      type: String,
      required: [true, "Level is required"],
      trim: true,
    },
    questions: {
      type: [questionSchema],
      default: [],
    },
    totalScore: {
      type: Number,
      default: 0,
    },
    summary: {
      type: String,
    },
    status: {
      type: String,
      enum: ["in-progress", "completed"],
      default: "in-progress",
    },
  },
  {
    // Automatically adds createdAt and updatedAt fields
    timestamps: true,
  }
);

export const Interview: Model<IInterview> = mongoose.model<IInterview>(
  "Interview",
  interviewSchema
);
