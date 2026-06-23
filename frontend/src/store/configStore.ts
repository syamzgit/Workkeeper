import { create } from "zustand";
import { http } from "@/lib/httpClient";

// ── Shift ──
export interface ShiftConfig {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  breakDuration: number;
  timeZone: string;
  isOvernight: boolean;
  applicableGroups: string[];
}

// ── Holiday ──
export interface HolidayConfig {
  id: string;
  name: string;
  date: string;
  type: "national" | "state" | "regional" | "optional";
  applicableOffices: string[];
}

interface BackendShift {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  breakDuration: number;
  timeZone: string;
  isOvernight: boolean;
  applicableGroups?: string[];
}

interface BackendHoliday {
  id: string;
  name: string;
  date: string;
  type: string;
  applicableOffices?: string[];
}

function mapShift(s: BackendShift): ShiftConfig {
  return {
    id: s.id,
    name: s.name,
    startTime: (s.startTime || "").slice(0, 5),
    endTime: (s.endTime || "").slice(0, 5),
    breakDuration: s.breakDuration,
    timeZone: s.timeZone || "IST",
    isOvernight: !!s.isOvernight,
    applicableGroups: s.applicableGroups ?? [],
  };
}

function holidayTypeToFrontend(t: string): HolidayConfig["type"] {
  switch ((t || "").toLowerCase()) {
    case "public": return "national";
    case "restricted": return "regional";
    default: return "optional";
  }
}

function holidayTypeToBackend(t: HolidayConfig["type"]): string {
  switch (t) {
    case "national": return "Public";
    case "regional":
    case "state": return "Restricted";
    default: return "Optional";
  }
}

function mapHoliday(h: BackendHoliday): HolidayConfig {
  return {
    id: h.id,
    name: h.name,
    date: (h.date || "").slice(0, 10),
    type: holidayTypeToFrontend(h.type),
    applicableOffices: h.applicableOffices ?? [],
  };
}

interface ConfigStore {
  shifts: ShiftConfig[];
  holidays: HolidayConfig[];
  loading: boolean;

  loadConfig: () => Promise<void>;

  addShift: (shift: Omit<ShiftConfig, "id">) => Promise<void>;
  updateShift: (id: string, updates: Partial<ShiftConfig>) => Promise<void>;
  deleteShift: (id: string) => Promise<void>;

  addHoliday: (holiday: Omit<HolidayConfig, "id">) => Promise<void>;
  updateHoliday: (id: string, updates: Partial<HolidayConfig>) => Promise<void>;
  deleteHoliday: (id: string) => Promise<void>;

  isHoliday: (date: string, office?: string) => HolidayConfig | null;
  getShiftById: (id: string) => ShiftConfig | undefined;
  getWarningsForDate: (date: string, office?: string) => string[];
}

function isWeekend(dateStr: string): boolean {
  const d = new Date(dateStr + "T00:00:00");
  return d.getDay() === 0 || d.getDay() === 6;
}

async function fetchShifts(): Promise<ShiftConfig[]> {
  const { data } = await http.get<BackendShift[]>("/shifts");
  return (data ?? []).map(mapShift);
}

async function fetchHolidays(): Promise<HolidayConfig[]> {
  const year = new Date().getFullYear();
  const { data } = await http.get<BackendHoliday[]>("/holidays", { params: { year } });
  return (data ?? []).map(mapHoliday);
}

export const useConfigStore = create<ConfigStore>((set, get) => ({
  shifts: [],
  holidays: [],
  loading: false,

  loadConfig: async () => {
    set({ loading: true });
    try {
      const [shifts, holidays] = await Promise.all([fetchShifts(), fetchHolidays()]);
      set({ shifts, holidays, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  addShift: async (shift) => {
    await http.post("/shifts", {
      name: shift.name,
      startTime: shift.startTime,
      endTime: shift.endTime,
      breakDuration: shift.breakDuration,
      timeZone: shift.timeZone,
      isOvernight: shift.isOvernight,
      applicableGroups: shift.applicableGroups,
      applicableStatuses: [],
    });
    set({ shifts: await fetchShifts() });
  },

  updateShift: async (id, updates) => {
    await http.put(`/shifts/${id}`, {
      name: updates.name,
      startTime: updates.startTime,
      endTime: updates.endTime,
      breakDuration: updates.breakDuration,
      isOvernight: updates.isOvernight,
    });
    set({ shifts: await fetchShifts() });
  },

  deleteShift: async (id) => {
    await http.delete(`/shifts/${id}`);
    set({ shifts: await fetchShifts() });
  },

  addHoliday: async (holiday) => {
    await http.post("/holidays", {
      name: holiday.name,
      date: holiday.date,
      type: holidayTypeToBackend(holiday.type),
    });
    set({ holidays: await fetchHolidays() });
  },

  updateHoliday: async (id, updates) => {
    await http.put(`/holidays/${id}`, {
      name: updates.name,
      date: updates.date,
      type: updates.type ? holidayTypeToBackend(updates.type) : undefined,
    });
    set({ holidays: await fetchHolidays() });
  },

  deleteHoliday: async (id) => {
    await http.delete(`/holidays/${id}`);
    set({ holidays: await fetchHolidays() });
  },

  isHoliday: (date, office) =>
    get().holidays.find(
      (h) => h.date === date && (!office || h.applicableOffices.length === 0 || h.applicableOffices.includes(office)),
    ) || null,

  getShiftById: (id) => get().shifts.find((s) => s.id === id),

  getWarningsForDate: (date, office) => {
    const warnings: string[] = [];
    if (isWeekend(date)) {
      const dayName = new Date(date + "T00:00:00").toLocaleDateString("en-US", { weekday: "long" });
      warnings.push(`${dayName} is a weekly off day. Recording attendance on weekly off is optional.`);
    }
    const holiday = get().isHoliday(date, office);
    if (holiday) {
      warnings.push(`${holiday.name} is a declared holiday (${holiday.type}). Recording attendance on a holiday is optional.`);
    }
    return warnings;
  },
}));
