import { useState } from "react";
import type { FormEvent, ReactElement } from "react";
import { useNavigate } from "react-router-dom";
import api, { getApiErrorMessage } from "../api/axios";
import ErrorAlert from "../components/ErrorAlert";
import Spinner from "../components/Spinner";
import { useAuth } from "../context/AuthContext";
import type { ApiResponse, Interview, StartInterviewInput } from "../types";

const ROLE_OPTIONS = [
  "MERN Developer",
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "React Developer",
] as const;

const LEVEL_OPTIONS = ["Beginner", "Intermediate"] as const;

// Protected Dashboard page where users pick a role and level to start an AI interview
function Dashboard(): ReactElement {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState<string>(ROLE_OPTIONS[0]);
  const [level, setLevel] = useState<string>(LEVEL_OPTIONS[0]);
  const [error, setError] = useState<string>("");
  const [isStarting, setIsStarting] = useState<boolean>(false);

  const handleStartInterview = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    setError("");
    setIsStarting(true);

    const payload: StartInterviewInput = { role, level };

    api
      .post<ApiResponse<Interview>>("/interviews/start", payload)
      .then((response) => {
        const interview = response.data.data;
        navigate(`/interview/${interview._id}`, { state: { interview } });
      })
      .catch((err: unknown) => {
        setError(getApiErrorMessage(err, "Could not start interview"));
      })
      .finally(() => {
        setIsStarting(false);
      });
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 sm:p-8 shadow-xl">
        <span className="inline-block rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300">
          Ready to Practise
        </span>
        <h1 className="mt-4 text-2xl sm:text-3xl font-bold text-white">
          Welcome, {user?.name ?? "Candidate"}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-300">
          Choose your target role and experience level to begin a 5-question AI mock interview.
        </p>

        {error && (
          <div className="mt-5">
            <ErrorAlert message={error} />
          </div>
        )}

        <form onSubmit={handleStartInterview} className="mt-6 space-y-5">
          <div>
            <label htmlFor="role" className="block text-sm font-medium text-slate-300">
              Target Role
            </label>
            <select
              id="role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
            >
              {ROLE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="level" className="block text-sm font-medium text-slate-300">
              Experience Level
            </label>
            <select
              id="level"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
            >
              {LEVEL_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={isStarting}
            className="flex w-full items-center justify-center rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {isStarting ? (
              <Spinner size="sm" label="Generating your first question..." />
            ) : (
              "Start Interview"
            )}
          </button>
        </form>
      </section>
    </main>
  );
}

export default Dashboard;
