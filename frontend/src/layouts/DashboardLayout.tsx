import { FC, useMemo, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Sidebar } from "@/components/ui/Sidebar";
import { TopNavbar } from "@/components/TopNavbar";
import { Breadcrumb } from "@/components/UI";
import { useAttendanceStore } from "@/store/attendanceStore";
import { useLeaveStore } from "@/store/leaveStore";
import { useEmployeeStore } from "@/store/employeeStore";
import { useConfigStore } from "@/store/configStore";

// Map route paths to breadcrumb labels
const ROUTE_LABELS: Record<string, string> = {
  "/":                          "Dashboard",
  "/attendance":                "Attendance",
  "/leave":                     "Leave Management",
  "/notifications":             "Notifications",
  "/profile":                   "My Profile",
  "/reports":                   "Reports",
  "/team":                      "My Team",
  "/leave-approvals":           "Leave Approvals",
  "/admin/dashboard":           "Admin Dashboard",
  "/admin/attendance-management": "Attendance Management",
  "/admin/leave-approvals":     "Leave Overview",
  "/admin/employee-management": "Employee Management",
  "/admin/audit-logs":          "Audit Logs",
  "/admin/reports":             "Reports",
  "/admin/config":              "Configuration",
};

export const DashboardLayout: FC = () => {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith("/admin");

  // Load shared data from the backend once, after login.
  useEffect(() => {
    useEmployeeStore.getState().loadEmployees();
    useAttendanceStore.getState().loadEntries();
    useLeaveStore.getState().loadLeaves();
    useConfigStore.getState().loadConfig();
  }, []);

  const breadcrumbItems = useMemo(() => {
    const items: { label: string; href?: string }[] = [{ label: isAdmin ? "Admin" : "WorkKeeper", href: isAdmin ? "/admin/dashboard" : "/" }];
    const label = ROUTE_LABELS[location.pathname];
    if (label && location.pathname !== "/" && location.pathname !== "/admin/dashboard") {
      items.push({ label });
    }
    return items;
  }, [location.pathname, isAdmin]);

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-dark-900">
      <Sidebar />
      <div className="flex flex-col flex-1 overflow-hidden">
        <TopNavbar />
        <main className="flex-1 overflow-auto">
          <div className="p-6 max-w-[1400px] mx-auto page-enter">
            {breadcrumbItems.length > 1 && <Breadcrumb items={breadcrumbItems} />}
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
