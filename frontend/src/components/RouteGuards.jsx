import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/authContext";

/** Redirects unauthenticated visitors to /login while preserving where they came from. */
export function ProtectedRoute() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}

/** Restricts customer-only pages like My Bookings so admins land on Admin Overview instead. */
export function UserRoute() {
  const { isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (isAdmin) {
    return <Navigate to="/admin/overview" replace />;
  }
  return <Outlet />;
}

/** Restricts admin-only screens to users with role === "ADMIN". */
export function AdminRoute() {
  const { isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (!isAdmin) {
    return <Navigate to="/events" replace />;
  }
  return <Outlet />;
}

/** Keeps logged-in users out of /login and /register. */
export function GuestRoute() {
  const { isAuthenticated, isAdmin } = useAuth();

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? "/admin/overview" : "/events"} replace />;
  }
  return <Outlet />;
}
