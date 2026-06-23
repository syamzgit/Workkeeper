import { User, EmployeeProfile, EmployeeDirectory } from "@/types";
import { useEmployeeStore } from "@/store/employeeStore";

const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));

// Read directly from the Zustand store on every call so admin edits in
// EmployeeManagement are immediately visible across attendance/leave/profile
// (no stale cached array).
function getEmployees(): User[] {
  return useEmployeeStore.getState().employees;
}

// Profiles are kept separate from employeeStore because they contain
// extra data (education, skills, documents, appraisals) managed
// independently via profileStore on the frontend.
const _profiles: Record<string, EmployeeProfile> = {};

function buildProfileFromUser(employee: User): EmployeeProfile {
  return {
    id: employee.id,
    personalInfo: {
      fullName: employee.name,
      email: employee.email,
      phone: employee.phone,
      personalEmail: employee.personalEmail || "",
      alternatePhone: employee.alternatePhone || "",
      dateOfBirth: employee.dateOfBirth || "",
      address: employee.address || "",
    },
    professional: {
      employeeId: employee.employeeId,
      designation: employee.designation,
      department: employee.department,
      group: employee.group,
      office: employee.office,
      team: employee.team,
      reportingManager: employee.reportingManager,
      lineManager: employee.lineManager,
      joinDate: employee.joinDate,
      status:
        employee.status === "active"
          ? "permanent"
          : employee.status === "probation"
            ? "probation"
            : "Trainee",
      probationEndDate: employee.probationEndDate,
      shiftId: employee.shiftId,
      timeZone: employee.timeZone,
      totalExperience: employee.totalExperience,
      organizationExperience: employee.organizationExperience,
    },
    education: [],
    skills: [],
    documents: [],
    appraisal: [],
    exitProcess: {
      noticeGivenDate: "",
      lastWorkingDay: "",
      reason: "",
      clearanceStatus: "pending",
    },
  };
}

function getOrCreateProfile(employeeId: string): EmployeeProfile {
  if (!_profiles[employeeId]) {
    const employee = getEmployees().find((e) => e.employeeId === employeeId);
    if (!employee) throw new Error(`Employee not found: ${employeeId}`);
    _profiles[employeeId] = buildProfileFromUser(employee);
  }
  return _profiles[employeeId];
}

function cloneProfile(profile: EmployeeProfile): EmployeeProfile {
  return {
    ...profile,
    personalInfo: { ...profile.personalInfo },
    professional: { ...profile.professional },
    education: [...profile.education],
    skills: [...profile.skills],
    documents: [...profile.documents],
    appraisal: profile.appraisal ? [...profile.appraisal] : [],
    exitProcess: profile.exitProcess ? { ...profile.exitProcess } : undefined,
  };
}

export const employeeService = {
  getProfile: async (employeeId: string): Promise<EmployeeProfile> => {
    await delay();
    const employee = getEmployees().find((e) => e.employeeId === employeeId);
    if (!employee) throw new Error(`Employee not found: ${employeeId}`);

    const profile = getOrCreateProfile(employeeId);

    // Re-sync professional and personal sections from the live store on
    // every read so cached profiles reflect the latest admin edits.
    profile.professional = {
      employeeId: employee.employeeId,
      designation: employee.designation,
      department: employee.department,
      group: employee.group,
      office: employee.office,
      team: employee.team,
      reportingManager: employee.reportingManager,
      lineManager: employee.lineManager,
      joinDate: employee.joinDate,
      status:
        employee.status === "active"
          ? "permanent"
          : employee.status === "probation"
            ? "probation"
            : "Trainee",
      probationEndDate: employee.probationEndDate,
      shiftId: employee.shiftId,
      timeZone: employee.timeZone,
      totalExperience: employee.totalExperience,
      organizationExperience: employee.organizationExperience,
    };
    profile.personalInfo = {
      fullName: employee.name,
      email: employee.email,
      phone: employee.phone,
      personalEmail: employee.personalEmail || "",
      alternatePhone: employee.alternatePhone || "",
      dateOfBirth: employee.dateOfBirth || "",
      address: employee.address || "",
    };

    return cloneProfile(profile);
  },

  updateProfile: async (
    employeeId: string,
    updates: Partial<EmployeeProfile>,
  ): Promise<EmployeeProfile> => {
    await delay();
    const profile = getOrCreateProfile(employeeId);
    if (updates.personalInfo)
      profile.personalInfo = { ...profile.personalInfo, ...updates.personalInfo };
    if (updates.professional)
      profile.professional = { ...profile.professional, ...updates.professional };
    if (updates.education) profile.education = updates.education;
    if (updates.skills) profile.skills = updates.skills;
    if (updates.documents) profile.documents = updates.documents;
    if (updates.appraisal) profile.appraisal = updates.appraisal;
    if (updates.exitProcess)
      profile.exitProcess = { ...profile.exitProcess, ...updates.exitProcess };
    return cloneProfile(profile);
  },

  getEmployeeById: async (employeeId: string): Promise<User> => {
    await delay();
    const employee = getEmployees().find((e) => e.employeeId === employeeId);
    if (!employee) throw new Error(`Employee not found: ${employeeId}`);
    return employee;
  },

  getAllEmployees: async (
    page = 1,
    limit = 50,
    filters?: { department?: string; team?: string; status?: string },
  ): Promise<{ employees: User[]; total: number }> => {
    await delay();
    let filtered = getEmployees();
    if (filters?.department)
      filtered = filtered.filter((e) => e.department === filters.department);
    if (filters?.team)
      filtered = filtered.filter((e) => e.team === filters.team);
    if (filters?.status)
      filtered = filtered.filter((e) => e.status === filters.status);
    const total = filtered.length;
    return { employees: filtered.slice((page - 1) * limit, page * limit), total };
  },

  getEmployeeDirectory: async (searchTerm?: string): Promise<EmployeeDirectory[]> => {
    await delay();
    return getEmployees()
      .filter((e) => {
        if (!searchTerm) return true;
        const s = searchTerm.toLowerCase();
        return (
          e.name.toLowerCase().includes(s) ||
          e.email.toLowerCase().includes(s) ||
          e.designation.toLowerCase().includes(s)
        );
      })
      .map((e) => {
        const profile = _profiles[e.employeeId];
        return {
          id: e.id,
          name: e.name,
          email: e.email,
          phone: e.phone,
          designation: e.designation,
          department: e.department,
          office: e.office,
          reportingManager: e.reportingManager,
          skills: profile?.skills.map((s) => s.name) ?? [],
        };
      });
  },

  getTeamMembers: async (teamId?: string, departmentId?: string): Promise<User[]> => {
    await delay();
    let filtered = getEmployees();
    if (teamId) filtered = filtered.filter((e) => e.team === teamId);
    if (departmentId) filtered = filtered.filter((e) => e.department === departmentId);
    return filtered;
  },

  getReportingManager: async (managerId: string): Promise<User | null> => {
    await delay();
    return getEmployees().find((e) => e.id === managerId) ?? null;
  },

  createEmployee: async (employeeData: Omit<User, "id" | "createdDate">): Promise<User> => {
    await delay();
    const newEmployee = await useEmployeeStore.getState().addEmployee(employeeData);
    if (!newEmployee) throw new Error("Failed to create employee");
    return newEmployee;
  },

  updateEmployee: async (employeeId: string, updates: Partial<User>): Promise<User> => {
    await delay();
    const employee = getEmployees().find((e) => e.employeeId === employeeId);
    if (!employee) throw new Error(`Employee not found: ${employeeId}`);
    await useEmployeeStore.getState().updateEmployee(employee.id, updates);
    // Invalidate cached profile so it re-syncs on next access
    delete _profiles[employeeId];
    return { ...employee, ...updates };
  },

  deleteEmployee: async (employeeId: string): Promise<void> => {
    await delay();
    const employee = getEmployees().find((e) => e.employeeId === employeeId);
    if (!employee) throw new Error(`Employee not found: ${employeeId}`);
    await useEmployeeStore.getState().deleteEmployee(employee.id);
    delete _profiles[employeeId];
  },

  assignShift: async (employeeId: string, shiftId: string): Promise<User> => {
    await delay();
    const employee = getEmployees().find((e) => e.employeeId === employeeId);
    if (!employee) throw new Error(`Employee not found: ${employeeId}`);
    await useEmployeeStore.getState().updateEmployee(employee.id, { shiftId });
    delete _profiles[employeeId];
    return { ...employee, shiftId };
  },

  assignTeam: async (employeeId: string, teamId: string): Promise<User> => {
    await delay();
    const employee = getEmployees().find((e) => e.employeeId === employeeId);
    if (!employee) throw new Error(`Employee not found: ${employeeId}`);
    await useEmployeeStore.getState().updateEmployee(employee.id, { team: teamId });
    delete _profiles[employeeId];
    return { ...employee, team: teamId };
  },

  getEmployeeSkills: async (employeeId: string): Promise<EmployeeProfile["skills"]> => {
    await delay();
    return getOrCreateProfile(employeeId).skills ?? [];
  },

  updateSkills: async (
    employeeId: string,
    skills: EmployeeProfile["skills"],
  ): Promise<EmployeeProfile["skills"]> => {
    await delay();
    const profile = getOrCreateProfile(employeeId);
    profile.skills = skills;
    return [...skills];
  },

  updateEducation: async (
    employeeId: string,
    education: EmployeeProfile["education"],
  ): Promise<EmployeeProfile["education"]> => {
    await delay();
    const profile = getOrCreateProfile(employeeId);
    profile.education = education;
    return [...education];
  },

  updateDocuments: async (
    employeeId: string,
    documents: EmployeeProfile["documents"],
  ): Promise<EmployeeProfile["documents"]> => {
    await delay();
    const profile = getOrCreateProfile(employeeId);
    profile.documents = documents;
    return [...documents];
  },

  getEmployeeCountByDepartment: async (): Promise<Record<string, number>> => {
    await delay();
    const counts: Record<string, number> = {};
    getEmployees().forEach((e) => {
      counts[e.department] = (counts[e.department] || 0) + 1;
    });
    return counts;
  },

  getActiveEmployeesCount: async (): Promise<number> => {
    await delay();
    return getEmployees().filter((e) => e.status === "active" || e.status === "permanent").length;
  },

  updateProfileCompletionStatus: async (
    employeeId: string,
    status: User["profileCompletionStatus"],
  ): Promise<void> => {
    await delay();
    const employee = getEmployees().find((e) => e.employeeId === employeeId);
    if (!employee) return;
    await useEmployeeStore.getState().updateEmployee(employee.id, {
      profileCompletionStatus: status,
      ...(status === "complete" ? { profileCompletedAt: new Date().toISOString() } : {}),
    });
  },
};
