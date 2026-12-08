import type { ReactElement } from "react";

// Describes the props needed to render a single interview question card
interface QuestionCardProps {
  questionNumber: number;
  totalQuestions: number;
  role: string;
  level: string;
  question: string;
}

// Displays the current AI interview question and context badges
function QuestionCard({
  questionNumber,
  totalQuestions,
  role,
  level,
  question,
}: QuestionCardProps): ReactElement {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="inline-block rounded-full border border-indigo-500/30 bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-300">
          Question {questionNumber} of {totalQuestions}
        </span>
        <span className="text-xs font-medium text-slate-400">
          {role} · {level}
        </span>
      </div>

      <h2 className="mt-5 text-xl font-semibold leading-relaxed text-white">
        {question}
      </h2>
    </section>
  );
}

export default QuestionCard;
