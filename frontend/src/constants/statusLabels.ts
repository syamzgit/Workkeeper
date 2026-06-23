// ── Global Attendance Status Labels & Colors ──
// Used consistently across ALL pages: Admin Dashboard, Reports, Attendance Management, Employee Dashboard

export const ATTENDANCE_STATUS = {
  present_office: {
    label: "Present (Office)",
    shortLabel: "Office",
    color: "#0d9488",       // teal-600
    bgClass: "bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300",
    dotClass: "bg-teal-500",
    chartColor: "#14b8a6",  // teal-500
    badgeVariant: "success" as const,
  },
  present_wfh: {
    label: "Present (WFH)",
    shortLabel: "WFH",
    color: "#0284c7",       // sky-600
    bgClass: "bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300",
    dotClass: "bg-sky-500",
    chartColor: "#38bdf8",  // sky-400
    badgeVariant: "info" as const,
  },
  absent: {
    label: "Not Marked",
    shortLabel: "Not Marked",
    color: "#f43f5e",       // rose-500
    bgClass: "bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300",
    dotClass: "bg-rose-500",
    chartColor: "#fb7185",  // rose-400
    badgeVariant: "danger" as const,
  },
  leave: {
    label: "On Leave",
    shortLabel: "Leave",
    color: "#f59e0b",       // amber-500
    bgClass: "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300",
    dotClass: "bg-amber-500",
    chartColor: "#fbbf24",  // amber-400
    badgeVariant: "warning" as const,
  },
} as const;

// Chart color palette for consistent visuals
export const CHART_COLORS = {
  primary: "#14b8a6",
  secondary: "#38bdf8",
  tertiary: "#fbbf24",
  quaternary: "#fb7185",
  quinary: "#a78bfa",
  senary: "#f472b6",
  septenary: "#fb923c",
};

export const CHART_COLOR_ARRAY = [
  "#14b8a6", "#38bdf8", "#fbbf24", "#fb7185",
  "#a78bfa", "#f472b6", "#fb923c", "#34d399",
  "#60a5fa", "#c084fc",
];

// Default pagination config
export const DEFAULT_PAGE_SIZE = 4;
