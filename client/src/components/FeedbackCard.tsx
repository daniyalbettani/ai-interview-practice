import type { ReactElement } from "react";

// Describes the props needed to display AI feedback for a single answered question
interface FeedbackCardProps {
  questionNumber: number;
  score: number;
  feedback: string;
}

// Shows the AI score (0-10) and feedback for the most recently answered question
function FeedbackCard({ questionNumber, score, feedback }: FeedbackCardProps): ReactElement {
  const scoreBadgeClass =
    score >= 7
      ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
      : score >= 4
        ? "border-amber-500/30 bg-amber-500/15 text-amber-300"
        : "border-red-500/30 bg-red-500/15 text-red-300";

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-xl">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-slate-200">
          Feedback on Question {questionNumber}
        </h3>
        <span
          className={`inline-block rounded-full border px-3 py-1 text-xs font-semibold ${scoreBadgeClass}`}
        >
          Score: {score} / 10
        </span>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-slate-300">{feedback}</p>
    </section>
  );
}

export default FeedbackCard;
