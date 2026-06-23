import { useMemo } from "react";
import { useAuthStore } from "@/store/authStore";
import { useEmployeeStore } from "@/store/employeeStore";

/**
 * Checks if the current user has direct reports based on the reportingManager field.
 * Any employee whose reportingManager matches the current user's name is a direct report.
 */
export const useTeamAccess = () => {
  const user = useAuthStore((s) => s.user);
  const employees = useEmployeeStore((s) => s.employees);

  const directReports = useMemo(() => {
    if (!user?.name || user.role === "admin") return [];
    return employees.filter(
      (e) => e.reportingManager === user.name && e.id !== user.id,
    );
  }, [user, employees]);

  const directReportIds = useMemo(
    () => new Set(directReports.map((e) => e.employeeId)),
    [directReports],
  );

  return {
    hasTeamAccess: directReports.length > 0,
    directReports,
    directReportIds,
  };
};
