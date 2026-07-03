import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/** Renders children only if the logged-in user's role is in `roles`; otherwise
 * redirects to `redirectTo` (defaults to the appointments page, which every
 * role can see). Assumes it's already inside a <ProtectedRoute>. */
export function RoleRoute({ roles, redirectTo = "/appointments", children }) {
  const { user } = useAuth();
  if (!roles.includes(user?.role)) {
    return <Navigate to={redirectTo} replace />;
  }
  return children;
}
