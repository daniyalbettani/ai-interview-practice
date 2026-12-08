import type { ReactElement } from "react";
import { Link, useLocation } from "react-router-dom";
import QuestionCard from "../components/QuestionCard";
import type { Interview } from "../types";

// Describes the optional router state passed when navigating from Dashboard
interface InterviewLocationState {
  interview?: Interview;
}

// Displays the active interview session starting with question 1
function InterviewPage(): ReactElement {
  const location = useLocation();
  const state = (location.state as InterviewLocationState | null) ?? null;
  const interview = state?.interview;

  if (!interview || interview.questions.length === 0) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12">
        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 text-center shadow-xl">
          <h1 className="text-xl font-bold text-white">No active interview loaded</h1>
          <p className="mt-2 text-sm text-slate-400">
            Start a new interview from your Dashboard to see the first question.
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

  const currentQuestionIndex = interview.questions.length - 1;
  const currentQuestion = interview.questions[currentQuestionIndex];

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 space-y-6">
      <QuestionCard
        questionNumber={currentQuestionIndex + 1}
        totalQuestions={5}
        role={interview.role}
        level={interview.level}
        question={currentQuestion.question}
      />

      <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 text-sm text-slate-400">
        Phase 3 complete: the first AI question is generated and saved. Submitting answers and
        AI feedback will be added in Phase 4.
      </section>
    </main>
  );
}

export default InterviewPage;
