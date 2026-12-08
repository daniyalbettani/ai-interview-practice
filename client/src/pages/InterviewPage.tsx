import { useState } from "react";
import type { ReactElement } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import api, { getApiErrorMessage } from "../api/axios";
import AnswerBox from "../components/AnswerBox";
import FeedbackCard from "../components/FeedbackCard";
import QuestionCard from "../components/QuestionCard";
import type { AnsweredBy, ApiResponse, Interview, SubmitAnswerInput } from "../types";

// Describes the optional router state passed when navigating from Dashboard
interface InterviewLocationState {
  interview?: Interview;
}

// Displays the active interview session: current question, answer box, and latest feedback
function InterviewPage(): ReactElement {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const state = (location.state as InterviewLocationState | null) ?? null;

  const [interview, setInterview] = useState<Interview | undefined>(state?.interview);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isFinishing, setIsFinishing] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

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

  const interviewId = id ?? interview._id;
  const lastIndex = interview.questions.length - 1;
  const latestQuestion = interview.questions[lastIndex];
  const allFiveAnswered =
    interview.questions.length === 5 && latestQuestion.answer !== undefined;

  // Find the most recently answered question to display its score and feedback
  const lastAnsweredIndex = allFiveAnswered ? lastIndex : lastIndex - 1;
  const lastAnsweredQuestion =
    lastAnsweredIndex >= 0 ? interview.questions[lastAnsweredIndex] : undefined;

  const handleSubmitAnswer = (answer: string, answeredBy: AnsweredBy): void => {
    setError("");
    setIsSubmitting(true);

    const payload: SubmitAnswerInput = {
      answer,
      answeredBy,
    };

    api
      .post<ApiResponse<Interview>>(`/interviews/${interviewId}/answer`, payload)
      .then((response) => {
        setInterview(response.data.data);
      })
      .catch((err: unknown) => {
        setError(getApiErrorMessage(err, "Could not submit your answer"));
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  const handleFinishInterview = (): void => {
    setError("");
    setIsFinishing(true);

    api
      .post<ApiResponse<Interview>>(`/interviews/${interviewId}/finish`)
      .then((response) => {
        navigate(`/result/${interviewId}`, { state: { interview: response.data.data } });
      })
      .catch((err: unknown) => {
        setError(getApiErrorMessage(err, "Could not finish interview"));
      })
      .finally(() => {
        setIsFinishing(false);
      });
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 space-y-6">
      {error && (
        <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-sm text-red-300">
          {error}
        </div>
      )}

      {lastAnsweredQuestion &&
        lastAnsweredQuestion.score !== undefined &&
        lastAnsweredQuestion.feedback && (
          <FeedbackCard
            questionNumber={lastAnsweredIndex + 1}
            score={lastAnsweredQuestion.score}
            feedback={lastAnsweredQuestion.feedback}
          />
        )}

      {allFiveAnswered ? (
        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 text-center shadow-xl">
          <h2 className="text-xl font-bold text-white">All 5 questions answered!</h2>
          <p className="mt-2 text-sm text-slate-300">
            Click below to calculate your final score out of 50 and generate your AI summary.
          </p>
          <button
            type="button"
            onClick={handleFinishInterview}
            disabled={isFinishing}
            className="mt-6 rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {isFinishing ? "Generating your summary..." : "Finish Interview & View Results"}
          </button>
        </section>
      ) : (
        <>
          <QuestionCard
            questionNumber={lastIndex + 1}
            totalQuestions={5}
            role={interview.role}
            level={interview.level}
            question={latestQuestion.question}
          />
          <AnswerBox onSubmit={handleSubmitAnswer} isSubmitting={isSubmitting} />
        </>
      )}
    </main>
  );
}

export default InterviewPage;
