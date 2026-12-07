import type { ReactElement, ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Describes the props for the ProtectedRoute wrapper component
interface ProtectedRouteProps {
  children: ReactNode;
}

// Blocks unauthenticated users from private pages and sends them to /login
function ProtectedRoute({ children }: ProtectedRouteProps): ReactElement {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

export default ProtectedRoute;
