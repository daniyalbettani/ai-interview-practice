import type { ReactElement } from "react";
import { useAuth } from "../context/AuthContext";

// Protected Dashboard page (Phase 2 placeholder; AI interview form will be added in Phase 3)
function Dashboard(): ReactElement {
  const { user } = useAuth();

  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 shadow-xl">
        <span className="inline-block rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300">
          Authenticated
        </span>
        <h1 className="mt-4 text-3xl font-bold text-white">
          Welcome, {user?.name ?? "Candidate"}
        </h1>
        <p className="mt-2 text-slate-300">
          You are signed in as <span className="font-medium text-white">{user?.email}</span>.
        </p>
        <p className="mt-4 text-sm text-slate-400">
          Phase 2 authentication is working. In Phase 3, you will be able to pick a role and level
          here to start your AI interview.
        </p>
      </section>
    </main>
  );
}

export default Dashboard;
