import { create } from "zustand";
import { LeaveType } from "@/types";
import { http } from "@/lib/httpClient";

// ── Types ──
export interface LeaveEntry {
  id: string;
  employeeId: string;
  employeeName: string;
  type: LeaveType;
  startDate: string;
  endDate: string;
  days: number;
  isHalfDay?: boolean;
  halfDayPeriod?: "first_half" | "second_half";
  reason: string;
  status: "pending" | "approved" | "rejected" | "withdrawn";
  approvedBy?: string;
  copiedTo?: string[];
  comments?: string;
  withdrawalReason?: string;
  createdAt: string;
}

export interface LeaveBalance {
  type: LeaveType;
  label: string;
  totalDays: number;
  usedDays: number;
  remainingDays: number;
  carryForward: number;
  description: string;
  applicableTo: string[];
}

export const LEAVE_TYPE_INFO: Record<LeaveType, { label: string; description: string; maxDays: number; applicableTo: string[] }> = {
  privilege: { label: "Privilege Leave", description: "2 paid days credited monthly to permanent employees", maxDays: 24, applicableTo: ["permanent", "active"] },
  optional: { label: "Optional Leave", description: "1 day paid leave on festival day (no holiday declared)", maxDays: 1, applicableTo: ["permanent", "active"] },
  paternity: { label: "Paternity Leave", description: "3 days paid leave for male employees (newborn care)", maxDays: 3, applicableTo: ["permanent", "active"] },
  maternity: { label: "Maternity Leave", description: "6 months paid leave for female employees (newborn care)", maxDays: 180, applicableTo: ["permanent", "active"] },
  bereavement: { label: "Bereavement Leave", description: "3 paid days for bereavement", maxDays: 3, applicableTo: ["permanent", "active"] },
  compensation: { label: "Compensation Leave", description: "Credited for compensation of extra work (approval required)", maxDays: 0, applicableTo: ["permanent", "active"] },
  loss_of_pay: { label: "Loss of Pay", description: "Unpaid leave. Available to all including probation/trainee.", maxDays: 365, applicableTo: ["permanent", "active", "probation", "Trainee"] },
};

// ── Backend <-> frontend leave type mapping ──
function toFrontendType(backendType: string): LeaveType {
  const t = (backendType || "").toLowerCase().replace(/_/g, "");
  if (t === "lossofpay") return "loss_of_pay";
  if (LEAVE_TYPE_INFO[t as LeaveType]) return t as LeaveType;
  return "privilege";
}

function toBackendType(t: LeaveType): string {
  if (t === "loss_of_pay") return "LossOfPay";
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function toFrontendStatus(s: string): LeaveEntry["status"] {
  const v = (s || "").toLowerCase();
  if (v === "cancelled") return "withdrawn";
  if (v === "approved" || v === "rejected" || v === "withdrawn") return v;
  return "pending";
}

interface BackendLeave {
  id: string;
  employeeId: string;
  employeeName?: string;
  employeeCode?: string;
  type: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: string;
  approvedBy?: string;
  approvedDate?: string;
  createdDate?: string;
  comments?: string;
  rejectionReason?: string;
  copiedTo?: string[];
}

function mapLeave(l: BackendLeave): LeaveEntry {
  return {
    id: l.id,
    // Use the employee CODE (EMP001) so existing page filters keep working.
    employeeId: l.employeeCode || l.employeeId,
    employeeName: l.employeeName || l.employeeCode || "",
    type: toFrontendType(l.type),
    startDate: (l.startDate || "").slice(0, 10),
    endDate: (l.endDate || "").slice(0, 10),
    days: l.days,
    reason: l.reason,
    status: toFrontendStatus(l.status),
    approvedBy: l.approvedBy,
    copiedTo: l.copiedTo,
    comments: l.comments || l.rejectionReason,
    createdAt: l.createdDate || new Date().toISOString(),
  };
}

interface LeaveStore {
  leaves: LeaveEntry[];
  loading: boolean;
  loadLeaves: () => Promise<void>;
  getBalances: (employeeId: string, employeeStatus: string, orgExperienceYears?: number) => LeaveBalance[];
  applyLeave: (leave: Omit<LeaveEntry, "id" | "createdAt" | "status">) => Promise<LeaveEntry | null>;
  updateLeave: (leaveId: string, updates: Partial<Pick<LeaveEntry, "type" | "startDate" | "endDate" | "days" | "reason" | "copiedTo" | "isHalfDay" | "halfDayPeriod">>) => Promise<void>;
  withdrawLeave: (leaveId: string, reason?: string) => Promise<void>;
  approveLeave: (leaveId: string, approvedBy: string, comments?: string) => Promise<void>;
  rejectLeave: (leaveId: string, approvedBy: string, comments?: string) => Promise<void>;
  getEmployeeLeaves: (employeeId: string) => LeaveEntry[];
  getAllLeaves: () => LeaveEntry[];
  getPendingLeaves: () => LeaveEntry[];
  importLeaves: (entries: Omit<LeaveEntry, "id" | "createdAt">[]) => Promise<number>;
}

function calcDays(start: string, end: string): number {
  const s = new Date(start + "T00:00:00");
  const e = new Date(end + "T00:00:00");
  let count = 0;
  const current = new Date(s);
  while (current <= e) {
    const dayOfWeek = current.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) count++;
    current.setDate(current.getDate() + 1);
  }
  return Math.max(count, 0);
}

async function fetchLeaves(): Promise<LeaveEntry[]> {
  const { data } = await http.get<{ items: BackendLeave[] }>("/leave/requests", {
    params: { page: 1, pageSize: 500 },
  });
  return (data?.items ?? []).map(mapLeave);
}

export const useLeaveStore = create<LeaveStore>((set, get) => ({
  leaves: [],
  loading: false,

  loadLeaves: async () => {
    set({ loading: true });
    try {
      set({ leaves: await fetchLeaves(), loading: false });
    } catch {
      set({ loading: false });
    }
  },

  getBalances: (employeeId, employeeStatus, orgExperienceYears = 0) => {
    const usedMap = new Map<LeaveType, number>();
    get().leaves
      .filter((l) => l.employeeId === employeeId && (l.status === "approved" || l.status === "pending"))
      .forEach((l) => {
        usedMap.set(l.type, (usedMap.get(l.type) || 0) + l.days);
      });

    const carryForwardCap = orgExperienceYears >= 5 ? 15 : orgExperienceYears >= 2 ? 10 : 5;

    return (Object.entries(LEAVE_TYPE_INFO) as [LeaveType, typeof LEAVE_TYPE_INFO[LeaveType]][]).map(([type, info]) => {
      const used = usedMap.get(type) || 0;
      const isPermanent = employeeStatus === "permanent" || employeeStatus === "active";
      const applicable = info.applicableTo.includes(employeeStatus) || (isPermanent && info.applicableTo.includes("permanent"));
      const total = applicable ? info.maxDays : 0;
      const remaining = Math.max(0, total - used);
      const carryForward = type === "privilege" ? Math.min(remaining, carryForwardCap) : 0;
      return {
        type,
        label: info.label,
        totalDays: total,
        usedDays: used,
        remainingDays: remaining,
        carryForward,
        description: info.description,
        applicableTo: info.applicableTo,
      };
    });
  },

  applyLeave: async (leave) => {
    try {
      const { data } = await http.post<BackendLeave>("/leave/requests", {
        type: toBackendType(leave.type),
        startDate: leave.startDate,
        endDate: leave.endDate,
        reason: leave.reason,
        copiedTo: leave.copiedTo,
      });
      const entry = mapLeave(data);
      set({ leaves: await fetchLeaves() });
      return entry;
    } catch {
      return null;
    }
  },

  updateLeave: async (leaveId, updates) => {
    await http.put(`/leave/requests/${leaveId}`, {
      startDate: updates.startDate,
      endDate: updates.endDate,
      reason: updates.reason,
    });
    set({ leaves: await fetchLeaves() });
  },

  withdrawLeave: async (leaveId, reason) => {
    await http.post(`/leave/requests/${leaveId}/withdraw`, { reason });
    set({ leaves: await fetchLeaves() });
  },

  approveLeave: async (leaveId, _approvedBy, comments) => {
    await http.post(`/leave/requests/${leaveId}/approve`, { comments });
    set({ leaves: await fetchLeaves() });
  },

  rejectLeave: async (leaveId, _approvedBy, comments) => {
    await http.post(`/leave/requests/${leaveId}/reject`, { reason: comments || "Rejected" });
    set({ leaves: await fetchLeaves() });
  },

  getEmployeeLeaves: (employeeId) =>
    get().leaves.filter((l) => l.employeeId === employeeId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),

  getAllLeaves: () => [...get().leaves].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),

  getPendingLeaves: () => get().leaves.filter((l) => l.status === "pending"),

  importLeaves: async (entries) => {
    let ok = 0;
    for (const e of entries) {
      try {
        await http.post("/leave/requests", {
          type: toBackendType(e.type),
          startDate: e.startDate,
          endDate: e.endDate,
          reason: e.reason,
        });
        ok++;
      } catch {
        // skip failed row
      }
    }
    set({ leaves: await fetchLeaves() });
    return ok;
  },
}));

export { calcDays };
