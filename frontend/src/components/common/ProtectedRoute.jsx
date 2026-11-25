import { Navigate, Outlet } from "react-router-dom";
import { getDashboardPathForRole, useAuth } from "../../context/AuthContext";

/**
 * Guards child routes by authentication status and optional allowed user roles.
 */
export default function ProtectedRoute({ allowedRoles }) {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
        <span>Verifying session...</span>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDashboardPathForRole(user.role)} replace />;
  }

  return <Outlet />;
}
