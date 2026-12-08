import type { ReactElement } from "react";
import { Link, useLocation } from "react-router-dom";
import type { Interview } from "../types";

// Describes the router state holding the completed interview passed to ResultPage
interface ResultLocationState {
  interview?: Interview;
}

// Displays the final interview score out of 50, AI summary, and question-by-question breakdown
function ResultPage(): ReactElement {
  const location = useLocation();
  const state = (location.state as ResultLocationState | null) ?? null;
  const interview = state?.interview;

  if (!interview) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12">
        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 text-center shadow-xl">
          <h1 className="text-xl font-bold text-white">No interview result loaded</h1>
          <p className="mt-2 text-sm text-slate-400">
            Complete an interview from your Dashboard to view your final result.
          </p>
          <Link
            to="/dashboard"
            className="mt-6 inline-block rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors"
          >
            Back to Dashboard
          </Link>
        </section>
      </main>
    );
  }

  const maxScore = 50;
  const percentage = Math.round((interview.totalScore / maxScore) * 100);

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 space-y-6">
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-block rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
              Interview Completed
            </span>
            <h1 className="mt-3 text-2xl font-bold text-white">
              {interview.role} ({interview.level})
            </h1>
          </div>

          <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-5 py-3 text-center">
            <p className="text-xs font-medium uppercase tracking-wide text-indigo-300">
              Total Score
            </p>
            <p className="mt-1 text-3xl font-bold text-white">
              {interview.totalScore} <span className="text-base font-normal text-slate-400">/ {maxScore}</span>
            </p>
          </div>
        </div>

        <div className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-indigo-500 transition-all"
            style={{ width: `${percentage}%` }}
          />
        </div>

        {interview.summary && (
          <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/70 p-5">
            <h2 className="text-sm font-semibold text-indigo-300">AI Summary & Next Steps</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{interview.summary}</p>
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <Link
            to="/dashboard"
            className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors"
          >
            Start Another Interview
          </Link>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-white">Question Breakdown</h2>
        {interview.questions.map((item, index) => (
          <article
            key={index}
            className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-xl space-y-3"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-wide text-indigo-300">
                Question {index + 1}
              </span>
              <span className="rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-200">
                Score: {item.score ?? 0} / 10
              </span>
            </div>

            <p className="text-base font-medium text-white">{item.question}</p>

            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 text-sm text-slate-300">
              <span className="font-medium text-slate-400">Your Answer: </span>
              {item.answer && item.answer.trim().length > 0 ? item.answer : "No answer provided"}
            </div>

            {item.feedback && (
              <p className="text-sm leading-relaxed text-slate-300">
                <span className="font-medium text-slate-400">Feedback: </span>
                {item.feedback}
              </p>
            )}
          </article>
        ))}
      </section>
    </main>
  );
}

export default ResultPage;
