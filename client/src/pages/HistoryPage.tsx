import { useEffect, useState } from "react";
import type { ReactElement } from "react";
import { Link, useParams } from "react-router-dom";
import api, { getApiErrorMessage } from "../api/axios";
import ErrorAlert from "../components/ErrorAlert";
import Spinner from "../components/Spinner";
import type { ApiResponse, Interview } from "../types";

// Formats MongoDB ISO date strings into a readable local date
const formatDate = (isoDate?: string): string => {
  if (!isoDate) {
    return "Unknown date";
  }
  return new Date(isoDate).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

// Displays either the list of past interviews (/history) or one interview's full details (/history/:id)
function HistoryPage(): ReactElement {
  const { id } = useParams<{ id: string }>();

  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [selectedInterview, setSelectedInterview] = useState<Interview | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    setError("");
    setIsLoading(true);

    if (id) {
      // Load one interview's full questions, answers, and feedback
      api
        .get<ApiResponse<Interview>>(`/interviews/${id}`)
        .then((response) => {
          setSelectedInterview(response.data.data);
        })
        .catch((err: unknown) => {
          setError(getApiErrorMessage(err, "Could not load interview details"));
        })
        .finally(() => {
          setIsLoading(false);
        });
      return;
    }

    setSelectedInterview(null);
    api
      .get<ApiResponse<Interview[]>>("/interviews")
      .then((response) => {
        setInterviews(response.data.data);
      })
      .catch((err: unknown) => {
        setError(getApiErrorMessage(err, "Could not load interview history"));
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [id]);

  if (isLoading) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 text-center text-sm text-slate-300 shadow-xl">
          <Spinner label={id ? "Loading interview details..." : "Loading interview history..."} />
        </section>
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8 sm:py-12 space-y-4">
        <ErrorAlert message={error} />
        {id && (
          <Link
            to="/history"
            className="inline-block rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-700 transition-colors"
          >
            Back to History
          </Link>
        )}
      </main>
    );
  }

  // Detail view when /history/:id is open
  if (id && selectedInterview) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-12 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/history"
            className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-700 transition-colors"
          >
            ← Back to History
          </Link>
          <span className="text-xs text-slate-400">
            {formatDate(selectedInterview.createdAt)}
          </span>
        </div>

        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span
                className={`inline-block rounded-full border px-3 py-1 text-xs font-semibold ${
                  selectedInterview.status === "completed"
                    ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                    : "border-amber-500/30 bg-amber-500/15 text-amber-300"
                }`}
              >
                {selectedInterview.status === "completed" ? "Completed" : "In Progress"}
              </span>
              <h1 className="mt-3 text-2xl font-bold text-white">
                {selectedInterview.role} ({selectedInterview.level})
              </h1>
            </div>

            <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-5 py-3 text-center">
              <p className="text-xs font-medium uppercase tracking-wide text-indigo-300">
                Total Score
              </p>
              <p className="mt-1 text-2xl font-bold text-white">
                {selectedInterview.totalScore}{" "}
                <span className="text-sm font-normal text-slate-400">/ 50</span>
              </p>
            </div>
          </div>

          {selectedInterview.summary && (
            <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/70 p-5">
              <h2 className="text-sm font-semibold text-indigo-300">AI Summary</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {selectedInterview.summary}
              </p>
            </div>
          )}
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-white">Questions & Feedback</h2>
          {selectedInterview.questions.map((item, index) => (
            <article
              key={index}
              className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-xl space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold uppercase tracking-wide text-indigo-300">
                  Question {index + 1}
                </span>
                {item.score !== undefined && (
                  <span className="rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-200">
                    Score: {item.score} / 10
                  </span>
                )}
              </div>

              <p className="text-base font-medium text-white">{item.question}</p>

              <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5 text-sm text-slate-300">
                <span className="font-medium text-slate-400">Your Answer: </span>
                {item.answer !== undefined && item.answer.trim().length > 0
                  ? item.answer
                  : "No answer provided"}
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

  // List view when /history is open
  return (
    <main className="mx-auto max-w-4xl px-4 py-12 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Interview History</h1>
          <p className="mt-1 text-sm text-slate-400">
            Click any past interview to review its questions, answers, and AI feedback.
          </p>
        </div>
        <Link
          to="/dashboard"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors"
        >
          New Interview
        </Link>
      </div>

      {interviews.length === 0 ? (
        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 text-center shadow-xl">
          <p className="text-slate-300">You have not started any interviews yet.</p>
          <Link
            to="/dashboard"
            className="mt-4 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors"
          >
            Start Your First Interview
          </Link>
        </section>
      ) : (
        <section className="space-y-3">
          {interviews.map((item) => (
            <Link
              key={item._id}
              to={`/history/${item._id}`}
              className="block rounded-2xl border border-slate-800 bg-slate-900/70 p-5 hover:border-indigo-500/50 transition-colors shadow-lg"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold text-white">
                    {item.role} · {item.level}
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    {formatDate(item.createdAt)} · {item.questions.length} question
                    {item.questions.length === 1 ? "" : "s"}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-medium ${
                      item.status === "completed"
                        ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                        : "border-amber-500/30 bg-amber-500/15 text-amber-300"
                    }`}
                  >
                    {item.status === "completed" ? "Completed" : "In Progress"}
                  </span>
                  <span className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1 text-xs font-semibold text-white">
                    {item.totalScore} / 50
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </section>
      )}
    </main>
  );
}

export default HistoryPage;
