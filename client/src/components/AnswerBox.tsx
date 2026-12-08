import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactElement } from "react";
import { useSpeechToText } from "../hooks/useSpeechToText";
import type { AnsweredBy } from "../types";
import Spinner from "./Spinner";

// Describes the props accepted by the AnswerBox component
interface AnswerBoxProps {
  onSubmit: (answer: string, answeredBy: AnsweredBy) => void;
  isSubmitting: boolean;
}

// Textarea form where the candidate types or speaks an answer to the current question
function AnswerBox({ onSubmit, isSubmitting }: AnswerBoxProps): ReactElement {
  const [answer, setAnswer] = useState<string>("");
  const [answeredBy, setAnsweredBy] = useState<AnsweredBy>("text");
  const baseTextRef = useRef<string>("");

  const {
    isSupported,
    isListening,
    transcript,
    error: speechError,
    start,
    stop,
  } = useSpeechToText();

  // Merge live speech transcript onto whatever text was already in the box before starting the mic
  useEffect(() => {
    if (!isListening || !transcript) {
      return;
    }

    const prefix = baseTextRef.current.trim();
    const nextValue = prefix ? `${prefix} ${transcript}` : transcript;
    setAnswer(nextValue);
    setAnsweredBy("voice");
  }, [isListening, transcript]);

  const handleToggleMic = (): void => {
    if (isListening) {
      stop();
      return;
    }
    baseTextRef.current = answer;
    start();
  };

  const handleTextChange = (value: string): void => {
    setAnswer(value);
    if (value.trim().length === 0) {
      setAnsweredBy("text");
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (isListening) {
      stop();
    }
    onSubmit(answer, answeredBy);
    setAnswer("");
    setAnsweredBy("text");
    baseTextRef.current = "";
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-xl space-y-4"
    >
      <div className="flex items-center justify-between gap-3">
        <label htmlFor="answer" className="block text-sm font-medium text-slate-300">
          Your Answer
        </label>

        {isSupported && (
          <button
            type="button"
            onClick={handleToggleMic}
            disabled={isSubmitting}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 ${
              isListening
                ? "border-red-500/50 bg-red-500/15 text-red-300 hover:bg-red-500/25"
                : "border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isListening ? "bg-red-400 animate-pulse" : "bg-slate-400"
              }`}
            />
            {isListening ? "Stop Mic" : "Speak Answer"}
          </button>
        )}
      </div>

      {speechError && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-300">
          {speechError}
        </div>
      )}

      <textarea
        id="answer"
        rows={5}
        value={answer}
        onChange={(e) => handleTextChange(e.target.value)}
        disabled={isSubmitting}
        placeholder={
          isListening
            ? "Listening... speak clearly into your microphone"
            : "Type your answer here or use the mic..."
        }
        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none disabled:opacity-60"
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <p className="text-xs text-slate-400">
          {answeredBy === "voice"
            ? "Voice input detected (you can edit before submitting)."
            : "Submitting an empty answer scores 0."}
        </p>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full sm:w-auto items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60 transition-colors cursor-pointer"
        >
          {isSubmitting ? <Spinner size="sm" label="Evaluating..." /> : "Submit Answer"}
        </button>
      </div>
    </form>
  );
}

export default AnswerBox;
