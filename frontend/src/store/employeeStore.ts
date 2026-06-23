import { create } from "zustand";
import { User } from "@/types";
import { http } from "@/lib/httpClient";

// ── Auto-generate Employee ID (preview only — backend assigns the real one) ──
function generateEmployeeId(employees: User[]): string {
  const nums = employees
    .map((e) => e.employeeId)
    .filter((id) => /^EMP\d+$/.test(id))
    .map((id) => parseInt(id.replace("EMP", ""), 10));
  const next = nums.length > 0 ? Math.max(...nums) + 1 : 1;
  return `EMP${String(next).padStart(3, "0")}`;
}

interface BackendUser {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  avatar?: string | null;
  department: string;
  designation: string;
  reportingManager?: string | null;
  group?: string | null;
  office?: string | null;
  team?: string | null;
  status: string;
  role: string;
  joinDate: string;
  phone?: string | null;
  yearsOfExperience?: number;
  shiftId?: string | null;
  createdDate?: string;
}

function mapUser(u: BackendUser): User {
  return {
    id: u.id,
    employeeId: u.employeeId,
    name: u.name,
    email: u.email,
    avatar: u.avatar ?? undefined,
    department: u.department,
    designation: u.designation,
    reportingManager: u.reportingManager ?? "",
    group: u.group ?? "",
    office: u.office ?? "",
    team: u.team ?? "",
    yearsOfExperience: u.yearsOfExperience ?? 0,
    joinDate: (u.joinDate || "").slice(0, 10),
    phone: u.phone ?? "",
    status: (u.status || "active") as User["status"],
    role: (u.role || "employee") as User["role"],
    shiftId: u.shiftId ?? undefined,
    createdDate: (u.createdDate || "").slice(0, 10),
  };
}

// ── Store ──
interface EmployeeStore {
  employees: User[];
  loading: boolean;
  loadEmployees: () => Promise<void>;
  addEmployee: (employee: Omit<User, "id" | "createdDate">) => Promise<User | null>;
  updateEmployee: (id: string, updates: Partial<User>) => Promise<void>;
  deleteEmployee: (id: string) => Promise<void>;
  getEmployeeById: (id: string) => User | undefined;
  getEmployeeByEmployeeId: (employeeId: string) => User | undefined;
  getEmployeeByEmail: (email: string) => User | undefined;
  getNextEmployeeId: () => string;
}

async function fetchEmployees(): Promise<User[]> {
  const { data } = await http.get<{ items: BackendUser[] }>("/employees", {
    params: { page: 1, pageSize: 500 },
  });
  return (data?.items ?? []).map(mapUser);
}

export const useEmployeeStore = create<EmployeeStore>((set, get) => ({
  employees: [],
  loading: false,

  loadEmployees: async () => {
    set({ loading: true });
    try {
      set({ employees: await fetchEmployees(), loading: false });
    } catch {
      set({ loading: false });
    }
  },

  addEmployee: async (employee) => {
    try {
      const { data } = await http.post<BackendUser>("/employees", {
        name: employee.name,
        email: employee.email,
        phone: employee.phone,
        department: employee.department,
        designation: employee.designation,
        groupName: employee.group,
        office: employee.office,
        team: employee.team,
        joinDate: employee.joinDate,
        shiftId: employee.shiftId,
        role: employee.role === "admin" ? "Admin" : "Employee",
        status: employee.status,
      });
      set({ employees: await fetchEmployees() });
      return mapUser(data);
    } catch {
      return null;
    }
  },

  updateEmployee: async (id, updates) => {
    await http.put(`/employees/${id}`, {
      name: updates.name,
      phone: updates.phone,
      department: updates.department,
      designation: updates.designation,
      groupName: updates.group,
      office: updates.office,
      team: updates.team,
      status: updates.status,
      shiftId: updates.shiftId,
    });
    set({ employees: await fetchEmployees() });
  },

  deleteEmployee: async (id) => {
    await http.delete(`/employees/${id}`);
    set({ employees: await fetchEmployees() });
  },

  getEmployeeById: (id) => get().employees.find((e) => e.id === id),
  getEmployeeByEmployeeId: (eid) => get().employees.find((e) => e.employeeId === eid),
  getEmployeeByEmail: (email) => get().employees.find((e) => e.email === email),
  getNextEmployeeId: () => generateEmployeeId(get().employees),
}));
