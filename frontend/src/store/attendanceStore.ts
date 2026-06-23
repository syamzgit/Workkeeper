import { create } from "zustand";
import { http } from "@/lib/httpClient";
import { useAuthStore } from "@/store/authStore";

// ── Types ──
export interface AttendanceEntry {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string; // YYYY-MM-DD
  type: "in" | "out";
  time: string; // HH:mm
  source: "manual" | "biometric";
  workingFromHome: boolean;
  shiftId?: string;
  createdAt: string;
  editedAt?: string;
  editedBy?: string;
}

export interface DailyAttendanceSummary {
  date: string;
  employeeId: string;
  entries: AttendanceEntry[];
  firstIn: string | null;
  lastOut: string | null;
  totalHours: number;
  status: "present" | "absent" | "wfh" | "half_day" | "holiday" | "weekend";
  isWfh: boolean;
}

interface AttendanceStore {
  entries: AttendanceEntry[];
  loading: boolean;
  /** code -> GUID map so the UI can create entries for any employee */
  empGuidByCode: Record<string, string>;

  loadEntries: () => Promise<void>;

  addEntry: (entry: Omit<AttendanceEntry, "id" | "createdAt">) => Promise<AttendanceEntry | null>;
  editEntry: (id: string, updates: Partial<Pick<AttendanceEntry, "time" | "type" | "workingFromHome">>, editedBy: string) => Promise<void>;
  deleteEntry: (id: string) => Promise<void>;

  getEntriesForDate: (employeeId: string, date: string) => AttendanceEntry[];
  getEntriesForEmployee: (employeeId: string) => AttendanceEntry[];
  getNextAction: (employeeId: string, date: string) => "in" | "out";
  getDailySummary: (employeeId: string, date: string) => DailyAttendanceSummary;
  getWeekSummaries: (employeeId: string) => DailyAttendanceSummary[];
  getMonthSummaries: (employeeId: string) => DailyAttendanceSummary[];
  getAllEmployeeSummariesForDate: (date: string) => DailyAttendanceSummary[];

  adminAddEntry: (entry: Omit<AttendanceEntry, "id" | "createdAt">) => Promise<AttendanceEntry | null>;
  adminEditEntry: (id: string, updates: Partial<Pick<AttendanceEntry, "time" | "type" | "workingFromHome">>, adminName: string) => Promise<void>;
}

// ── Helpers ──
function calcHours(entries: AttendanceEntry[]): number {
  const ins = entries.filter((e) => e.type === "in").map((e) => e.time).sort();
  const outs = entries.filter((e) => e.type === "out").map((e) => e.time).sort();
  if (ins.length === 0) return 0;
  const firstIn = ins[0];
  const lastOut = outs.length > 0 ? outs[outs.length - 1] : null;
  if (!lastOut) return 0;
  const [inH, inM] = firstIn.split(":").map(Number);
  const [outH, outM] = lastOut.split(":").map(Number);
  let hours = outH - inH + (outM - inM) / 60;
  if (hours < 0) hours += 24;
  return Math.round(hours * 100) / 100;
}

function isWeekend(dateStr: string): boolean {
  const d = new Date(dateStr + "T00:00:00");
  return d.getDay() === 0 || d.getDay() === 6;
}

function today(): string {
  return new Date().toISOString().split("T")[0];
}

function yesterday(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split("T")[0];
}

function nowTime(): string {
  return new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });
}

// ── Backend mapping ──
interface BackendEntry {
  id: string;
  employeeId: string;
  employeeName?: string;
  employeeCode?: string;
  date: string;
  time: string;
  type: string;
  source: string;
  workingFromHome: boolean;
  remarks?: string;
}

function mapEntry(e: BackendEntry): AttendanceEntry {
  return {
    id: e.id,
    employeeId: e.employeeCode || e.employeeId,
    employeeName: e.employeeName || e.employeeCode || "",
    date: (e.date || "").slice(0, 10),
    type: (e.type || "in").toLowerCase() === "out" ? "out" : "in",
    time: (e.time || "").slice(0, 5),
    source: (e.source || "").toLowerCase() === "biometric" ? "biometric" : "manual",
    workingFromHome: !!e.workingFromHome,
    createdAt: `${(e.date || "").slice(0, 10)}T${(e.time || "00:00").slice(0, 5)}:00Z`,
  };
}

async function fetchEntries(): Promise<{ entries: AttendanceEntry[]; map: Record<string, string> }> {
  const { data } = await http.get<BackendEntry[]>("/attendance/entries");
  const list = data ?? [];
  const map: Record<string, string> = {};
  list.forEach((e) => {
    if (e.employeeCode) map[e.employeeCode] = e.employeeId;
  });
  return { entries: list.map(mapEntry), map };
}

async function fetchEmpMap(): Promise<Record<string, string>> {
  try {
    const { data } = await http.get<{ items: { id: string; employeeId: string }[] }>(
      "/employees",
      { params: { page: 1, pageSize: 500 } },
    );
    const map: Record<string, string> = {};
    (data?.items ?? []).forEach((e) => {
      map[e.employeeId] = e.id;
    });
    return map;
  } catch {
    return {};
  }
}

/** Resolve an employee code (EMP001) to its backend GUID. */
function resolveGuid(employeeId: string, map: Record<string, string>): string | null {
  if (map[employeeId]) return map[employeeId];
  // Already a GUID?
  if (/^[0-9a-f-]{36}$/i.test(employeeId)) return employeeId;
  const me = useAuthStore.getState().user;
  if (me && me.employeeId === employeeId && me.id) return me.id;
  return null;
}

export const useAttendanceStore = create<AttendanceStore>((set, get) => ({
  entries: [],
  loading: false,
  empGuidByCode: {},

  loadEntries: async () => {
    set({ loading: true });
    try {
      const [{ entries, map }, empMap] = await Promise.all([fetchEntries(), fetchEmpMap()]);
      set({ entries, empGuidByCode: { ...empMap, ...map }, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  addEntry: async (entry) => {
    const guid = resolveGuid(entry.employeeId, get().empGuidByCode);
    if (!guid) return null;
    try {
      await http.post("/attendance", {
        employeeId: guid,
        date: entry.date,
        time: entry.time.length === 5 ? `${entry.time}:00` : entry.time,
        type: entry.type === "out" ? "Out" : "In",
        source: entry.source === "biometric" ? "Biometric" : "Manual",
        workingFromHome: entry.workingFromHome,
      });
      const { entries, map } = await fetchEntries();
      set((s) => ({ entries, empGuidByCode: { ...s.empGuidByCode, ...map } }));
      return entries.find((e) => e.employeeId === entry.employeeId && e.date === entry.date && e.time === entry.time) ?? null;
    } catch {
      return null;
    }
  },

  editEntry: async (id, updates) => {
    await http.put(`/attendance/${id}`, {
      time: updates.time && updates.time.length === 5 ? `${updates.time}:00` : updates.time,
      workingFromHome: updates.workingFromHome,
    });
    const { entries } = await fetchEntries();
    set({ entries });
  },

  deleteEntry: async (id) => {
    await http.delete(`/attendance/${id}`);
    const { entries } = await fetchEntries();
    set({ entries });
  },

  getEntriesForDate: (employeeId, date) =>
    get().entries.filter((e) => e.employeeId === employeeId && e.date === date).sort((a, b) => a.time.localeCompare(b.time)),

  getEntriesForEmployee: (employeeId) =>
    get().entries.filter((e) => e.employeeId === employeeId).sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time)),

  getNextAction: (employeeId, date) => {
    const dayEntries = get().getEntriesForDate(employeeId, date);
    if (dayEntries.length === 0) return "in";
    return dayEntries[dayEntries.length - 1].type === "in" ? "out" : "in";
  },

  getDailySummary: (employeeId, date) => {
    const dayEntries = get().getEntriesForDate(employeeId, date);
    const ins = dayEntries.filter((e) => e.type === "in");
    const outs = dayEntries.filter((e) => e.type === "out");
    const firstIn = ins.length > 0 ? ins[0].time : null;
    const lastOut = outs.length > 0 ? outs[outs.length - 1].time : null;
    const totalHours = calcHours(dayEntries);
    const isWfh = dayEntries.some((e) => e.workingFromHome);
    const isWeekendDay = isWeekend(date);

    let status: DailyAttendanceSummary["status"] = "absent";
    if (isWeekendDay && dayEntries.length === 0) status = "weekend";
    else if (dayEntries.length > 0 && isWfh) status = "wfh";
    else if (dayEntries.length > 0 && totalHours >= 4) status = "present";
    else if (dayEntries.length > 0 && totalHours < 4) status = "half_day";

    return { date, employeeId, entries: dayEntries, firstIn, lastOut, totalHours, status, isWfh };
  },

  getWeekSummaries: (employeeId) => {
    const summaries: DailyAttendanceSummary[] = [];
    const now = new Date();
    const dayOfWeek = now.getDay();
    const monday = new Date(now);
    monday.setDate(now.getDate() - ((dayOfWeek + 6) % 7));
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      summaries.push(get().getDailySummary(employeeId, d.toISOString().split("T")[0]));
    }
    return summaries;
  },

  getMonthSummaries: (employeeId) => {
    const summaries: DailyAttendanceSummary[] = [];
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      summaries.push(get().getDailySummary(employeeId, d.toISOString().split("T")[0]));
    }
    return summaries;
  },

  getAllEmployeeSummariesForDate: (date) => {
    const allEmployeeIds = [...new Set(get().entries.map((e) => e.employeeId))];
    return allEmployeeIds.map((empId) => get().getDailySummary(empId, date));
  },

  adminAddEntry: (entry) => get().addEntry(entry),
  adminEditEntry: (id, updates, adminName) => get().editEntry(id, updates, adminName),
}));

export { today, yesterday, nowTime, isWeekend };
