import { FC, ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import { Shield } from "lucide-react";

interface AccessGuardProps {
  children: ReactNode;
  roles: ("admin" | "employee")[];
  fallback?: "redirect" | "message";
}

export const AccessGuard: FC<AccessGuardProps> = ({ children, roles, fallback = "message" }) => {
  const { user } = useAuthStore();

  if (!user || !roles.includes(user.role)) {
    if (fallback === "redirect") {
      return <Navigate to="/" replace />;
    }
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Shield className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">Access Denied</p>
          <p className="text-sm text-gray-400 mt-1">You don't have permission to view this page.</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
