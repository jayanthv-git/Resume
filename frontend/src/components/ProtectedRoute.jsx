import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LoadingState } from "./States";

export function ProtectedRoute({ role, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <LoadingState fullPage label="Restoring your session…" />;
  if (!user) return <Navigate to={role === "APPLICANT" ? "/applicant/login" : "/login"} replace state={{ from: location.pathname }} />;
  if (user.role !== role) return <Navigate to={user.role === "APPLICANT" ? "/applicant/dashboard" : "/dashboard"} replace />;
  return children;
}

export function GuestRoute({ role, children }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingState fullPage label="Checking your session…" />;
  if (user?.role === role) {
    return <Navigate to={role === "APPLICANT" ? "/applicant/dashboard" : "/dashboard"} replace />;
  }
  return children;
}
