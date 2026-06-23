import { useAuthStore } from "@/store/authStore";
import { AppAction, AppResource, canAccessRoute, hasPermission } from "@/constants/rbac";

export const useAuthorization = () => {
  const user = useAuthStore((s) => s.user);

  const canViewRoute = (resource: AppResource) =>
    canAccessRoute(user?.role, resource);

  const can = (resource: AppResource, action: AppAction) =>
    hasPermission(user?.role, resource, action);

  return {
    user,
    role: user?.role,
    canViewRoute,
    can,
  };
};

