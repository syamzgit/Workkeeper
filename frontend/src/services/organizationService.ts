import { Shift, Department, Team, Role, Permission } from "@/types";

const delay = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));

// Mock data
const mockShifts: Shift[] = [
  {
    id: "shift_1",
    name: "Morning Shift",
    startTime: "09:00",
    endTime: "18:00",
    breakDuration: 60,
    timeZone: "IST",
    applicableGroups: ["Tech", "Operations"],
    createdDate: "2026-01-01",
  },
  {
    id: "shift_2",
    name: "Evening Shift",
    startTime: "14:00",
    endTime: "23:00",
    breakDuration: 45,
    timeZone: "IST",
    applicableGroups: ["Tech"],
    createdDate: "2026-01-01",
  },
];

const mockDepartments: Department[] = [
  {
    id: "dept_1",
    name: "Engineering",
    headId: "usr_1",
    group: "Tech",
    office: "Bangalore",
    createdDate: "2026-01-01",
  },
  {
    id: "dept_2",
    name: "Human Resources",
    headId: "usr_2",
    group: "Operations",
    office: "Bangalore",
    createdDate: "2026-01-01",
  },
];

const mockTeams: Team[] = [
  {
    id: "team_1",
    name: "Backend",
    leaderId: "usr_1",
    departmentId: "dept_1",
    members: ["usr_1", "usr_3"],
    createdDate: "2026-01-01",
  },
  {
    id: "team_2",
    name: "Frontend",
    leaderId: "usr_3",
    departmentId: "dept_1",
    members: ["usr_3"],
    createdDate: "2026-01-01",
  },
];

const mockRoles: Role[] = [
  {
    id: "role_1",
    name: "Employee",
    description: "Standard employee role",
    permissions: [
      { id: "perm_1", resource: "attendance", action: "view", scope: "own" },
      { id: "perm_2", resource: "leave", action: "view", scope: "own" },
      { id: "perm_3", resource: "profile", action: "view", scope: "own" },
    ],
    dataAccessLevel: {
      roleId: "role_1",
      canViewSalary: false,
      canViewAppraisals: false,
      canViewLeaveBalance: true,
      aggregateLevel: "employee",
    },
  },
  {
    id: "role_2",
    name: "Admin",
    description: "Full administrator access",
    permissions: [
      { id: "perm_7", resource: "attendance", action: "view", scope: "organization" },
      { id: "perm_8", resource: "attendance", action: "edit", scope: "organization" },
      { id: "perm_9", resource: "leave", action: "view", scope: "organization" },
      { id: "perm_10", resource: "leave", action: "edit", scope: "organization" },
      { id: "perm_11", resource: "employee", action: "view", scope: "organization" },
      { id: "perm_12", resource: "employee", action: "create", scope: "organization" },
      { id: "perm_13", resource: "employee", action: "edit", scope: "organization" },
    ],
    dataAccessLevel: {
      roleId: "role_3",
      canViewSalary: true,
      canViewAppraisals: true,
      canViewLeaveBalance: true,
      aggregateLevel: "organization",
    },
  },
];

// Admin Service
export const adminService = {
  // ============ SHIFT MANAGEMENT ============
  getAllShifts: async (): Promise<Shift[]> => {
    await delay();
    return mockShifts;
  },

  getShiftById: async (shiftId: string): Promise<Shift> => {
    await delay();
    const shift = mockShifts.find((s) => s.id === shiftId);
    if (!shift) throw new Error("Shift not found");
    return shift;
  },

  createShift: async (shiftData: Omit<Shift, "id" | "createdDate">): Promise<Shift> => {
    await delay();
    const newShift: Shift = {
      ...shiftData,
      id: `shift_${Math.random()}`,
      createdDate: new Date().toISOString().split("T")[0],
    };
    mockShifts.push(newShift);
    return newShift;
  },

  updateShift: async (shiftId: string, updates: Partial<Shift>): Promise<Shift> => {
    await delay();
    const shift = mockShifts.find((s) => s.id === shiftId);
    if (!shift) throw new Error("Shift not found");
    Object.assign(shift, updates, { updatedDate: new Date().toISOString().split("T")[0] });
    return shift;
  },

  deleteShift: async (shiftId: string): Promise<void> => {
    await delay();
    const index = mockShifts.findIndex((s) => s.id === shiftId);
    if (index === -1) throw new Error("Shift not found");
    mockShifts.splice(index, 1);
  },

  // ============ DEPARTMENT MANAGEMENT ============
  getAllDepartments: async (): Promise<Department[]> => {
    await delay();
    return mockDepartments;
  },

  createDepartment: async (deptData: Omit<Department, "id" | "createdDate">): Promise<Department> => {
    await delay();
    const newDept: Department = {
      ...deptData,
      id: `dept_${Math.random()}`,
      createdDate: new Date().toISOString().split("T")[0],
    };
    mockDepartments.push(newDept);
    return newDept;
  },

  updateDepartment: async (deptId: string, updates: Partial<Department>): Promise<Department> => {
    await delay();
    const dept = mockDepartments.find((d) => d.id === deptId);
    if (!dept) throw new Error("Department not found");
    Object.assign(dept, updates);
    return dept;
  },

  // ============ TEAM MANAGEMENT ============
  getAllTeams: async (): Promise<Team[]> => {
    await delay();
    return mockTeams;
  },

  getTeamsByDepartment: async (departmentId: string): Promise<Team[]> => {
    await delay();
    return mockTeams.filter((t) => t.departmentId === departmentId);
  },

  createTeam: async (teamData: Omit<Team, "id" | "createdDate">): Promise<Team> => {
    await delay();
    const newTeam: Team = {
      ...teamData,
      id: `team_${Math.random()}`,
      createdDate: new Date().toISOString().split("T")[0],
    };
    mockTeams.push(newTeam);
    return newTeam;
  },

  updateTeam: async (teamId: string, updates: Partial<Team>): Promise<Team> => {
    await delay();
    const team = mockTeams.find((t) => t.id === teamId);
    if (!team) throw new Error("Team not found");
    Object.assign(team, updates);
    return team;
  },

  addTeamMember: async (teamId: string, memberId: string): Promise<Team> => {
    await delay();
    const team = mockTeams.find((t) => t.id === teamId);
    if (!team) throw new Error("Team not found");
    if (!team.members.includes(memberId)) {
      team.members.push(memberId);
    }
    return team;
  },

  removeTeamMember: async (teamId: string, memberId: string): Promise<Team> => {
    await delay();
    const team = mockTeams.find((t) => t.id === teamId);
    if (!team) throw new Error("Team not found");
    team.members = team.members.filter((m) => m !== memberId);
    return team;
  },

  // ============ ROLE & PERMISSION MANAGEMENT ============
  getAllRoles: async (): Promise<Role[]> => {
    await delay();
    return mockRoles;
  },

  getRoleById: async (roleId: string): Promise<Role> => {
    await delay();
    const role = mockRoles.find((r) => r.id === roleId);
    if (!role) throw new Error("Role not found");
    return role;
  },

  createRole: async (roleData: Omit<Role, "id">): Promise<Role> => {
    await delay();
    const newRole: Role = {
      ...roleData,
      id: `role_${Math.random()}`,
    };
    mockRoles.push(newRole);
    return newRole;
  },

  updateRole: async (roleId: string, updates: Partial<Role>): Promise<Role> => {
    await delay();
    const role = mockRoles.find((r) => r.id === roleId);
    if (!role) throw new Error("Role not found");
    Object.assign(role, updates);
    return role;
  },

  addPermissionToRole: async (roleId: string, permission: Permission): Promise<Role> => {
    await delay();
    const role = mockRoles.find((r) => r.id === roleId);
    if (!role) throw new Error("Role not found");
    role.permissions.push(permission);
    return role;
  },

  removePermissionFromRole: async (roleId: string, permissionId: string): Promise<Role> => {
    await delay();
    const role = mockRoles.find((r) => r.id === roleId);
    if (!role) throw new Error("Role not found");
    role.permissions = role.permissions.filter((p) => p.id !== permissionId);
    return role;
  },

  // ============ REPORTING & STATISTICS ============
  getDashboardStatistics: async (): Promise<any> => {
    await delay();
    return {
      totalEmployees: 150,
      activeEmployees: 145,
      onLeaveToday: 5,
      presentToday: 140,
      absentToday: 5,
      departmentCount: 8,
      teamCount: 25,
      pendingLeaveRequests: 12,
      attendanceIssues: 3,
    };
  },

  getEmployeeOnboardingData: async (): Promise<any> => {
    await delay();
    return {
      newJoiners: [
        { id: "emp_new_1", name: "Jane Smith", joinDate: "2026-03-01" },
        { id: "emp_new_2", name: "Mike Johnson", joinDate: "2026-03-05" },
      ],
      inTrial: 5,
      probationEnding: 2,
    };
  },
};
