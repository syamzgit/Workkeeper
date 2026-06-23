/**
 * holidayService.ts — calls the .NET backend (/api/holidays).
 */
import { http } from "@/lib/httpClient";
import { Holiday } from "@/types";

// Backend holiday_type enum -> frontend Holiday.type
type BackendHoliday = {
  id: string;
  name: string;
  date: string;
  type: string;
  applicableGroups?: string[];
  applicableOffices?: string[];
};

function mapType(backendType: string): Holiday["type"] {
  switch ((backendType || "").toLowerCase()) {
    case "public":
      return "national";
    case "restricted":
      return "regional";
    case "optional":
      return "custom";
    default:
      return "custom";
  }
}

function toBackendType(t: Holiday["type"]): string {
  switch (t) {
    case "national":
      return "Public";
    case "regional":
      return "Restricted";
    default:
      return "Optional";
  }
}

function mapHoliday(h: BackendHoliday): Holiday {
  return {
    id: h.id,
    name: h.name,
    date: h.date,
    type: mapType(h.type),
    applicableGroups: h.applicableGroups ?? [],
    applicableOffices: h.applicableOffices ?? [],
    createdDate: h.date,
  };
}

export const holidayService = {
  getAllHolidays: async (
    year?: number,
    group?: string,
    office?: string,
  ): Promise<Holiday[]> => {
    const params: Record<string, string | number> = {};
    if (year) params.year = year;
    if (office) params.office = office;
    const { data } = await http.get<BackendHoliday[]>("/holidays", { params });
    let list = (data ?? []).map(mapHoliday);
    if (group) list = list.filter((h) => h.applicableGroups.includes(group));
    return list;
  },

  isHoliday: async (
    date: string,
    group?: string,
    office?: string,
  ): Promise<boolean> => {
    const year = new Date(date).getFullYear();
    const list = await holidayService.getAllHolidays(year, group, office);
    return list.some((h) => h.date === date);
  },

  addHoliday: async (
    holiday: Omit<Holiday, "id" | "createdDate">,
  ): Promise<Holiday> => {
    const { data } = await http.post<BackendHoliday>("/holidays", {
      name: holiday.name,
      date: holiday.date,
      type: toBackendType(holiday.type),
    });
    return mapHoliday(data);
  },

  deleteHoliday: async (holidayId: string): Promise<void> => {
    await http.delete(`/holidays/${holidayId}`);
  },
};
