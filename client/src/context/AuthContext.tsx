import { createContext, useContext, useState } from "react";
import type { ReactElement, ReactNode } from "react";
import type { User } from "../types";

// Describes the authentication state and actions shared across the React app
interface AuthContextValue {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
}

// Describes the props accepted by the AuthProvider component
interface AuthProviderProps {
  children: ReactNode;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const readStoredUser = (): User | null => {
  const rawUser = localStorage.getItem("user");
  if (!rawUser) {
    return null;
  }

  // Parse carefully so corrupted storage does not crash the app
  const parsed: unknown = JSON.parse(rawUser);
  if (
    typeof parsed === "object" &&
    parsed !== null &&
    "id" in parsed &&
    "name" in parsed &&
    "email" in parsed &&
    typeof parsed.id === "string" &&
    typeof parsed.name === "string" &&
    typeof parsed.email === "string"
  ) {
    return { id: parsed.id, name: parsed.name, email: parsed.email };
  }

  return null;
};

export function AuthProvider({ children }: AuthProviderProps): ReactElement {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("token"));
  const [user, setUser] = useState<User | null>(() => readStoredUser());

  const login = (newToken: string, newUser: User): void => {
    // Save in localStorage so refreshing the page keeps the user logged in
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const logout = (): void => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  };

  const value: AuthContextValue = {
    user,
    token,
    isAuthenticated: Boolean(token && user),
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Custom hook so components can read auth state cleanly
export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
};
