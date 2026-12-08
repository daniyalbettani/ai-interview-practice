import type { ReactElement } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Top navigation bar that adapts links based on whether the user is logged in
function Navbar(): ReactElement {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = (): void => {
    logout();
    navigate("/login");
  };

  return (
    <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur">
      <nav className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link
          to={isAuthenticated ? "/dashboard" : "/"}
          className="text-base sm:text-lg font-bold tracking-tight text-white hover:text-indigo-300 transition-colors"
        >
          AI Interview Practice
        </Link>

        <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-sm">
          {isAuthenticated && user ? (
            <>
              <span className="hidden sm:inline text-slate-300">Hi, {user.name}</span>
              <Link
                to="/dashboard"
                className="text-slate-300 hover:text-white transition-colors"
              >
                Dashboard
              </Link>
              <Link
                to="/history"
                className="text-slate-300 hover:text-white transition-colors"
              >
                History
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 font-medium text-slate-200 hover:bg-slate-700 transition-colors cursor-pointer"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-slate-300 hover:text-white transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-indigo-600 px-3 py-1.5 font-medium text-white hover:bg-indigo-500 transition-colors"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
