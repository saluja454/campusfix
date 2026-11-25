import { Navigate, Outlet } from "react-router-dom";
import { getDashboardPathForRole, useAuth } from "../context/AuthContext";

/**
 * Layout for public routes (/login, /register).
 * Redirects already-authenticated users to their role dashboard.
 */
export default function PublicLayout() {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
        <span>Loading session...</span>
      </div>
    );
  }

  if (isAuthenticated && user) {
    return <Navigate to={getDashboardPathForRole(user.role)} replace />;
  }

  return <Outlet />;
}
