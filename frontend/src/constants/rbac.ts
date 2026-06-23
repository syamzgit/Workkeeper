import { UserRole } from "@/types";

// ═══════════════════════════════════════════════════════════════
// RBAC — Roles, Permissions, Resource types
// ═══════════════════════════════════════════════════════════════

export type AppResource =
  | "dashboard"
  | "attendance"
  | "leave"
  | "notifications"
  | "profile"
  | "reports"
  | "team"
  | "leave_approvals";

export type AdminResource =
  | "admin_dashboard"
  | "admin_attendance"
  | "admin_leave_approvals"
  | "admin_employees"
  | "admin_audit_logs"
  | "admin_reports"
  | "admin_config";

export type AppAction = "view" | "edit" | "delete" | "manage" | "approve";

type RolePermissionMatrix = {
  [R in UserRole]: {
    routes: AppResource[];
    adminRoutes: AdminResource[];
    permissions: Partial<Record<AppResource, AppAction[]>>;
  };
};

export const ROLE_PERMISSIONS: RolePermissionMatrix = {
  employee: {
    routes: ["dashboard", "attendance", "leave", "notifications", "profile", "reports", "team", "leave_approvals"],
    adminRoutes: [],
    permissions: {
      dashboard: ["view"],
      attendance: ["view", "edit"],
      leave: ["view", "edit"],
      notifications: ["view"],
      profile: ["view"],
      reports: ["view"],
      team: ["view"],
      leave_approvals: ["view", "approve"],
    },
  },
  admin: {
    routes: ["dashboard", "attendance", "leave", "notifications", "profile", "reports"],
    adminRoutes: [
      "admin_dashboard",
      "admin_attendance",
      "admin_leave_approvals",
      "admin_employees",
      "admin_audit_logs",
      "admin_reports",
      "admin_config",
    ],
    permissions: {
      dashboard: ["view", "manage"],
      attendance: ["view", "edit", "delete", "manage"],
      leave: ["view", "edit", "delete", "manage", "approve"],
      notifications: ["view", "edit", "delete", "manage"],
      profile: ["view", "edit", "manage"],
      reports: ["view", "manage"],
    },
  },
};

export const canAccessRoute = (role: UserRole | undefined, resource: AppResource): boolean => {
  if (!role) return false;
  return ROLE_PERMISSIONS[role].routes.includes(resource);
};

export const hasPermission = (role: UserRole | undefined, resource: AppResource, action: AppAction): boolean => {
  if (!role) return false;
  return (ROLE_PERMISSIONS[role].permissions[resource] || []).includes(action);
};

export const canAccessAdmin = (role: UserRole | undefined): boolean => {
  if (!role) return false;
  return ROLE_PERMISSIONS[role].adminRoutes.length > 0;
};

export const isAdmin = (role: UserRole | undefined): boolean => role === "admin";

// ═══════════════════════════════════════════════════════════════
// ORG_HIERARCHY — Department → Group → Team → Designations
// ═══════════════════════════════════════════════════════════════
// This is the single source of truth for cascading dropdowns
// used in Employee Management, filters, and profile pages.

export const ORG_HIERARCHY: Record<string, Record<string, Record<string, string[]>>> = {
  "Engineering / Development": {
    Tech: {
      Backend:    ["Intern / Trainee", "Junior Software Engineer", "Software Engineer", "Senior Software Engineer", "Lead Engineer"],
      Frontend:   ["Intern / Trainee", "Junior Software Engineer", "Software Engineer", "Senior Software Engineer", "Lead Engineer"],
      "Full Stack": ["Software Engineer", "Senior Software Engineer", "Lead Engineer"],
      Mobile:     ["Intern / Trainee", "Junior Software Engineer", "Software Engineer", "Senior Software Engineer", "Lead Engineer"],
    },
    Architecture: {
      Platform:       ["Software Architect", "Senior Architect", "Principal Engineer"],
      Infrastructure: ["Software Architect", "Senior Architect"],
    },
  },
  "QA / Testing": {
    Tech: {
      "Manual QA":  ["QA Intern", "QA Engineer", "Senior QA Engineer", "Test Lead"],
      Automation:   ["QA Engineer", "Senior QA Engineer", "SDET", "Test Lead"],
    },
  },
  "DevOps / Cloud": {
    Tech: {
      Infrastructure: ["DevOps Engineer", "Senior DevOps Engineer", "Cloud Engineer", "SRE Engineer"],
      Platform:       ["DevOps Engineer", "Senior DevOps Engineer", "Cloud Architect"],
      Security:       ["Security Engineer", "Senior Security Engineer"],
    },
  },
  "IT Support": {
    Operations: {
      Helpdesk: ["IT Support Executive", "Senior IT Support Executive"],
      Network:  ["Network Engineer", "Senior Network Engineer"],
      Systems:  ["System Administrator", "Senior System Administrator"],
    },
  },
  "UI/UX": {
    Design: {
      "Product Design": ["UI Designer", "UX Designer", "Product Designer", "Senior UI/UX Designer", "Design Lead"],
      "Visual Design":  ["Graphic Designer", "Senior Graphic Designer", "Visual Design Lead"],
      "UX Research":    ["UX Researcher", "Senior UX Researcher"],
    },
  },
  "Data & Analytics": {
    Tech: {
      "Data Engineering": ["Data Engineer", "Senior Data Engineer", "Lead Data Engineer"],
      BI:                 ["Data Analyst", "Senior Data Analyst", "BI Developer"],
      "Data Science":     ["Data Scientist", "Senior Data Scientist", "ML Engineer"],
    },
  },
  "Human Resources": {
    Operations: {
      Recruitment:          ["HR Executive", "Senior HR Executive", "HR Manager"],
      "Employee Relations": ["HR Executive", "Senior HR Executive", "HR Manager"],
      Compliance:           ["Compliance Officer", "Senior Compliance Officer"],
    },
  },
  Finance: {
    Operations: {
      Accounts:  ["Accountant", "Senior Accountant", "Finance Manager"],
      Payroll:   ["Payroll Executive", "Senior Payroll Executive"],
    },
  },
  Administration: {
    Operations: {
      "General Admin": ["Admin Executive", "Senior Admin Executive", "Admin Manager"],
      Facilities:      ["Facilities Coordinator", "Facilities Manager"],
    },
  },
};

// ── Helper functions for cascading dropdowns ──────────────────

/** All department names. */
export const DEPARTMENTS = Object.keys(ORG_HIERARCHY);

/** Groups available for a given department. */
export const getGroupsForDepartment = (dept: string): string[] =>
  dept && ORG_HIERARCHY[dept] ? Object.keys(ORG_HIERARCHY[dept]) : [];

/** Teams available for a given department + group. */
export const getTeamsForGroup = (dept: string, group: string): string[] =>
  dept && group && ORG_HIERARCHY[dept]?.[group]
    ? Object.keys(ORG_HIERARCHY[dept][group])
    : [];

/** Designations available for a given department + group + team. */
export const getDesignationsForTeam = (dept: string, group: string, team: string): string[] =>
  ORG_HIERARCHY[dept]?.[group]?.[team] ?? [];

/** All designations for a department (flat, deduplicated). */
export const getDesignationsForDepartment = (dept: string): string[] => {
  if (!ORG_HIERARCHY[dept]) return [];
  const all = Object.values(ORG_HIERARCHY[dept]).flatMap((teams) =>
    Object.values(teams).flat(),
  );
  return [...new Set(all)];
};

/** Office locations. */
export const OFFICES = ["Ahmedabad", "Bengaluru","Remote"];

/** Employment types. */
export const EMPLOYMENT_TYPES = [
  { value: "full_time", label: "Full Time" },
  { value: "part_time", label: "Part Time" },
  { value: "contract", label: "Contract" },
  
];

/** Shift options. */
export const SHIFTS = [
  { value: "",        label: "General" },
  { value: "morning", label: "Morning (6 AM – 2 PM)" },
  { value: "day",     label: "Day (9 AM – 6 PM)" },
  { value: "evening", label: "Evening (2 PM – 10 PM)" },
  { value: "night",   label: "Night (10 PM – 6 AM)" },
];

// ── Backward-compatible flat mapping ─────────────────────────
/** @deprecated Use ORG_HIERARCHY + helper functions instead. */
export const DEPARTMENT_DESIGNATIONS: Record<string, string[]> = Object.fromEntries(
  DEPARTMENTS.map((dept) => [dept, getDesignationsForDepartment(dept)]),
);
