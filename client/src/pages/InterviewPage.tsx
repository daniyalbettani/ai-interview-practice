import { useEffect, useState } from "react";
import type { ReactElement } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import api, { getApiErrorMessage } from "../api/axios";
import AnswerBox from "../components/AnswerBox";
import FeedbackCard from "../components/FeedbackCard";
import QuestionCard from "../components/QuestionCard";
import { useTextToSpeech } from "../hooks/useTextToSpeech";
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

  const { speak, stop, isMuted, toggleMute } = useTextToSpeech();

  const currentQuestionText =
    interview && interview.questions.length > 0
      ? interview.questions[interview.questions.length - 1].question
      : "";
  const isInterviewWaitingForAnswer =
    Boolean(interview && interview.questions.length > 0) &&
    !(
      interview?.questions.length === 5 &&
      interview.questions[interview.questions.length - 1].answer !== undefined
    );

  // Read each newly loaded question aloud automatically (unless muted)
  useEffect(() => {
    if (isInterviewWaitingForAnswer && currentQuestionText) {
      speak(currentQuestionText);
    }
  }, [currentQuestionText, isInterviewWaitingForAnswer, speak]);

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
    stop();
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
    stop();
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
          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => speak(latestQuestion.question)}
              disabled={isMuted}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 disabled:opacity-50 transition-colors cursor-pointer"
            >
              Replay Question
            </button>
            <button
              type="button"
              onClick={toggleMute}
              className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                isMuted
                  ? "border-amber-500/40 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25"
                  : "border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
              }`}
            >
              {isMuted ? "Unmute Voice" : "Mute Voice"}
            </button>
          </div>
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
