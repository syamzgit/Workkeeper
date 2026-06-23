// ── Roles & Status ──
export type UserRole = "employee" | "admin";
export type EmployeeStatus = "active" | "inactive" | "on_leave" | "probation" | "permanent" | "Trainee";

// ── User / Auth ──
export interface User {
  id: string;
  name: string;
  email: string;
  personalEmail?: string;
  avatar?: string;
  employeeId: string;
  department: string;
  designation: string;
  reportingManager: string;
  lineManager?: string;
  group: string;
  office: string;
  team: string;
  yearsOfExperience: number;
  totalExperience?: number;
  organizationExperience?: number;
  joinDate: string;
  phone: string;
  alternatePhone?: string;
  dateOfBirth?: string;
  address?: string;
  timeZone?: string;
  status: EmployeeStatus;
  role: UserRole;
  shiftId?: string;
  probationEndDate?: string;
  isTrainee?: boolean;
  contractType?: "full_time" | "part_time";
  profileCompletionStatus?: "incomplete" | "personal_completed" | "employment_completed" | "complete";
  profileCompletedAt?: string;
  createdDate: string;
  updatedDate?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number; // seconds
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

// ── Attendance ──
export interface AttendanceRecord {
  id: string;
  employeeId?: string;
  employeeName?: string;
  date: string;
  inTime: string | null;
  outTime: string | null;
  status: "present" | "absent" | "wfh" | "half_day";
  workingHours: number;
  workingFromHome?: boolean;
  shift?: string;
  location?: string | null;
  source: "manual" | "biometric" | "selfie" | "system";
  notes?: string;
}

export interface AttendanceSummary {
  totalManualEntries: number;
  totalBiometricEntries: number;
  totalSelfieEntries: number;
  missedEntries: number;
  pendingApprovals: number;
}

export interface Shift {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  breakDuration: number;
  timeZone: string;
  applicableGroups: string[];
  appliesToStatuses?: ("probation" | "permanent" | "Trainee")[];
  isOvernight?: boolean;
  createdDate: string;
  updatedDate?: string;
}

// ── Leave ──
export type LeaveType = "privilege" | "optional" | "paternity" | "maternity" | "bereavement" | "compensation" | "loss_of_pay";

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName?: string;
  type: LeaveType;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: "pending" | "approved" | "rejected" | "withdrawn" | "cancelled";
  approvedBy?: string;
  approvedDate?: string;
  createdDate: string;
  updatedDate?: string;
  copiedTo?: string[];
  comments?: string;
  withdrawalReason?: string;
}

export interface LeaveBalance {
  type: LeaveType;
  totalDays: number;
  usedDays: number;
  remainingDays: number;
  carryForward: number;
}

export interface LeaveConfiguration {
  type: LeaveType;
  maxDaysPerYear: number;
  carryForwardDays: number;
  requiresApproval: boolean;
  applicableTo: ("permanent" | "Trainee" | "probation")[];
  description: string;
}

// ── Notification ──
export interface Notification {
  id: string;
  title: string;
  message: string;
  type: "info" | "warning" | "error" | "success";
  timestamp: string;
  read: boolean;
  channel?: "inApp" | "email" | "msTeams";
  category?: "missing_attendance" | "attendance_updated" | "leave_balance" | "leave_status" | "admin_notice";
  action?: { label: string; url: string };
}

export interface NotificationPreferences {
  preferredEmail: string;
  inAppNotifications: boolean;
  emailNotifications: boolean;
  teamsNotifications: boolean;
  alertTypes: {
    missingAttendance: boolean;
    leaveApprovalStatus: boolean;
    attendanceUpdates: boolean;
    administratorNotices: boolean;
    leaveReminders: boolean;
  };
}

// ── Profile ──
export interface EmployeeProfile {
  id: string;
  personalInfo: {
    fullName: string;
    email: string;
    phone: string;
    alternatePhone?: string;
    personalEmail?: string;
    dateOfBirth?: string;
    address?: string;
  };
  professional: {
    employeeId: string;
    designation: string;
    department: string;
    group: string;
    office: string;
    team: string;
    reportingManager: string;
    lineManager?: string;
    joinDate: string;
    status: "probation" | "permanent" | "Trainee";
    probationEndDate?: string;
    shiftId?: string;
    timeZone?: string;
    totalExperience?: number;
    organizationExperience?: number;
  };
  education: Array<{
    id: string;
    course: string;
    specialization?: string;
    cgpa?: string;
    durationFrom?: string;
    durationTo?: string;
  }>;
  skills: Array<{
    id: string;
    name: string;
    level: "beginner" | "intermediate" | "advanced" | "expert";
    department?: string;
    group?: string;
    office?: string;
    team?: string;
    designation?: string;
  }>;
  documents: Array<{
    id: string;
    name: string;
    type: string;
    uploadDate: string;
    fileName?: string;
    status?: "submitted" | "pending" | "rejected";
  }>;
  appraisal?: Array<{
    year: number;
    rating: "poor" | "average" | "good" | "excellent";
    comments?: string;
    reviewer?: string;
  }>;
  exitProcess?: {
    noticeGivenDate?: string;
    lastWorkingDay?: string;
    reason?: string;
    clearanceStatus?: "pending" | "completed";
  };
}

// ── Team ──
export interface TeamMember {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  designation: string;
  department: string;
  status: "present" | "absent" | "wfh" | "on_leave";
  inTime?: string;
  outTime?: string;
}

// ── Dashboard ──
export interface DashboardData {
  todaysLeaves: TeamMember[];
  upcomingLeaves: Array<{ employee: TeamMember; startDate: string; endDate: string }>;
  yourTeam: TeamMember[];
  yourPresence: {
    firstIn: string;
    lastOut: string;
    totalHours: number;
    weekData: Array<{ day: string; hours: number }>;
  };
  todaysPresence: {
    presentCount: number;
    wfhCount: number;
    onLeaveCount: number;
    absentCount: number;
  };
  quickInfo: {
    reportingTo: string;
    employeeId: string;
    group: string;
    office: string;
    department: string;
    team: string;
  };
}

// ── Audit ──
export interface AuditLog {
  id: string;
  action: "create" | "update" | "delete";
  entity: "attendance" | "leave" | "profile" | "employee" | "leave_approval";
  entityId: string;
  changedBy: string;
  changes: Record<string, { old: any; new: any }>;
  timestamp: string;
  ipAddress?: string;
}

// ── Reports ──
export interface AttendanceReport {
  employeeId: string;
  employeeName: string;
  totalDays: number;
  presentDays: number;
  absentDays: number;
  wfhDays: number;
  halfDays: number;
  averageWorkingHours: number;
  lateCheckInDays: number;
  earlyCheckOutDays: number;
}

export interface LeaveReport {
  employeeId: string;
  employeeName: string;
  type: string;
  totalLeaves: number;
  usedLeaves: number;
  remainingLeaves: number;
  carryForwardLeaves: number;
  expiringLeaves: number;
}

export interface WorkHoursReport {
  employeeId: string;
  employeeName: string;
  week: string;
  totalHours: number;
  productiveHours: number;
  officeHours: number;
  wfhHours: number;
}

// ── Org Structure ──
export interface Department {
  id: string;
  name: string;
  headId: string;
  group: string;
  office: string;
  createdDate: string;
}

export interface Team {
  id: string;
  name: string;
  leaderId: string;
  departmentId: string;
  members: string[];
  createdDate: string;
}

export interface Holiday {
  id: string;
  name: string;
  date: string;
  type: "national" | "state" | "regional" | "custom";
  applicableGroups: string[];
  applicableOffices: string[];
  createdDate: string;
}

// ── RBAC ──
export interface Permission {
  id: string;
  resource: string;
  action: "view" | "create" | "edit" | "delete";
  scope: "own" | "team" | "department" | "organization";
}

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: Permission[];
  dataAccessLevel?: Omit<DataAccessControl, "id">;
}

export interface EmployeeDirectory {
  id: string;
  name: string;
  email: string;
  phone: string;
  designation: string;
  department: string;
  office: string;
  avatar?: string;
  reportingManager: string;
  skills: string[];
}

// ── API ──
export interface APIResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasMore: boolean;
}

export interface DataAccessControl {
  id: string;
  roleId: string;
  canViewSalary: boolean;
  canViewAppraisals: boolean;
  canViewLeaveBalance: boolean;
  aggregateLevel: "employee" | "team" | "department" | "organization";
}

export interface SkillConfig {
  id: string;
  name: string;
  department?: string;
  group?: string;
  office?: string;
  team?: string;
  designation?: string;
  levels: ("beginner" | "intermediate" | "expert")[];
}

export interface AlertConfiguration {
  id: string;
  employeeId: string;
  alertType: "missing_attendance" | "leave_approval_status" | "administrator_notice" | "leave_reminder" | "attendance_update";
  deliveryChannels: ("email" | "msTeams" | "inApp")[];
  isEnabled: boolean;
  createdDate: string;
}

export interface ApprovalWorkflow {
  id: string;
  leaveRequestId: string;
  currentApprover: string;
  approvalLevel: number;
  status: "pending" | "approved" | "rejected";
  comments?: string;
  actionDate?: string;
}

export interface DataImport {
  id: string;
  importType: "leaves" | "attendance" | "employees" | "shifts";
  fileName: string;
  status: "pending" | "processing" | "completed" | "failed";
  totalRecords: number;
  successfulRecords: number;
  failedRecords: number;
  importedDate: string;
  importedBy: string;
}
