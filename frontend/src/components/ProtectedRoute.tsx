import { FC } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import { canAccessAdmin } from "@/constants/rbac";

interface ProtectedRouteProps {
  children: React.ReactElement;
}

export const ProtectedRoute: FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Block non-admin users from accessing /admin/* routes
  if (location.pathname.startsWith("/admin") && !canAccessAdmin(user?.role)) {
    return <Navigate to="/" replace />;
  }

  // Admin only uses Admin Panel — redirect away from employee routes
  if (user?.role === "admin" && !location.pathname.startsWith("/admin")) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return children;
};
