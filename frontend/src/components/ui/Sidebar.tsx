import { FC, useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Home, Clock, Calendar, Bell, BarChart2,
  Users, Shield, Settings, ClipboardCheck,
} from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { useEmployeeStore } from "@/store/employeeStore";

const Sidebar: FC = () => {
  const location  = useLocation();
  const { user }  = useAuthStore();

  const employees = useEmployeeStore((s) => s.employees);

  const role      = user?.role;
  const isAdmin   = role === "admin";
  const isAdminPage = location.pathname.startsWith("/admin");

  // Show team nav items if user has direct reports
  const hasTeamAccess = useMemo(
    () => !isAdmin && !!user?.name && employees.some((e) => e.reportingManager === user.name),
    [user, employees, isAdmin],
  );

  // ── Employee nav (all roles see these) ─────────────────────────
  const employeeNavItems: {
    name: string;
    to: string;
    icon: typeof Home;
    dividerBefore?: boolean;
  }[] = [
    { name: "Dashboard",     to: "/",              icon: Home },
    { name: "Attendance",    to: "/attendance",    icon: Clock },
    { name: "Leave",         to: "/leave",         icon: Calendar },
  ];

  // Team nav — only if user has people reporting to them
  if (hasTeamAccess) {
    employeeNavItems.push(
      { name: "My Team",          to: "/team",             icon: Users },
      { name: "Leave Approvals",  to: "/leave-approvals",  icon: ClipboardCheck },
    );
  }

  // Divider then secondary items
  employeeNavItems.push(
    { name: "Reports",       to: "/reports",       icon: BarChart2, dividerBefore: true },
    { name: "Notifications", to: "/notifications", icon: Bell },
  );

  // ── Admin nav ──────────────────────────────────────────────────
  const adminNavItems = [
    { name: "Dashboard",     to: "/admin/dashboard",              icon: Home },
    { name: "Attendance",    to: "/admin/attendance-management",  icon: Clock },
    { name: "Leave Overview",to: "/admin/leave-approvals",        icon: Calendar },
    { name: "Employees",     to: "/admin/employee-management",    icon: Users },
    { name: "Audit Logs",    to: "/admin/audit-logs",             icon: Shield },
    { name: "Reports",       to: "/admin/reports",                icon: BarChart2 },
    { name: "Configuration", to: "/admin/config",                 icon: Settings },
  ];

  // Admin ALWAYS sees admin nav — they don't use the employee portal
  const navItems     = isAdmin ? adminNavItems : employeeNavItems;
  const sectionLabel = isAdmin ? "Administration" : "Menu";

  return (
    <aside className="w-[260px] bg-white dark:bg-dark-900 border-r border-gray-200/80 dark:border-dark-700/80 flex flex-col shadow-sidebar">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-gray-100 dark:border-dark-800">
        <Link to={isAdmin ? "/admin/dashboard" : "/"} className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
            <span className="text-white font-bold text-sm">W</span>
          </div>
          <div>
            <span className="text-lg font-bold text-gray-900 dark:text-white tracking-tight">WorkKeeper</span>
            {isAdmin && (
              <span className="block text-[10px] font-medium text-primary-600 dark:text-primary-400 -mt-0.5">
                Admin Panel
              </span>
            )}
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <p className="px-3 py-2 text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
          {isAdminPage && <Shield className="w-3 h-3" />}
          {sectionLabel}
        </p>

        {navItems.map((item) => {
          const active = location.pathname === item.to;
          const Icon   = item.icon;
          return (
            <div key={item.to}>
              {(item as { dividerBefore?: boolean }).dividerBefore && (
                <div className="my-2 mx-3 border-t border-gray-200 dark:border-dark-700" />
              )}
              <Link
                to={item.to}
                className={`
                  flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium
                  transition-all duration-150
                  ${active
                    ? "bg-primary-50 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-50 dark:text-gray-400 dark:hover:text-white dark:hover:bg-dark-800"
                  }
                `}
              >
                <Icon className={`w-[18px] h-[18px] shrink-0 ${active ? "text-primary-600 dark:text-primary-400" : "text-gray-400 dark:text-gray-500"}`} />
                <span className="flex-1">{item.name}</span>
                {active && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-600 dark:bg-primary-400" />
                )}
              </Link>
            </div>
          );
        })}
      </nav>
    </aside>
  );
};

export { Sidebar };
