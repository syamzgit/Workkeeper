import { z } from "zod";

// Auth Schemas
export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type LoginFormData = z.infer<typeof loginSchema>;

// Attendance Schemas
export const attendanceRecordSchema = z
  .object({
    date: z.string().refine((val) => !isNaN(Date.parse(val)), "Invalid date"),
    inTime: z
      .string()
      .refine(
        (val) => val === "" || /^([0-1]\d|2[0-3]):[0-5]\d$/.test(val),
        "Invalid time format (HH:mm)",
      )
      .default(""),
    outTime: z
      .string()
      .refine(
        (val) => val === "" || /^([0-1]\d|2[0-3]):[0-5]\d$/.test(val),
        "Invalid time format (HH:mm)",
      )
      .optional()
      .default(""),
    notes: z.string().max(500, "Notes must be less than 500 characters").optional(),
    shift: z.string().optional(),
    workingFromHome: z.boolean().default(false),
    location: z.string().optional(),
  })
  .refine(
    (data) => data.inTime !== "" || data.outTime !== "",
    {
      message: "At least one time (IN or OUT) is required",
      path: ["inTime"],
    },
  );

export type AttendanceRecordFormData = z.infer<typeof attendanceRecordSchema>;

// Leave Schemas
export const applyLeaveSchema = z
  .object({
    type: z.enum([
      "privilege",
      "optional",
      "paternity",
      "maternity",
      "bereavement",
      "compensation",
      "loss_of_pay",
    ]),
    startDate: z.string().refine((val) => !isNaN(Date.parse(val)), "Invalid date"),
    endDate: z.string().refine((val) => !isNaN(Date.parse(val)), "Invalid date"),
    reason: z.string().min(10, "Reason must be at least 10 characters").max(500),
    copiedTo: z.array(z.string()).optional(),
  })
  .refine(
    (data) => new Date(data.startDate) <= new Date(data.endDate),
    { message: "End date must be after start date", path: ["endDate"] }
  );

export type ApplyLeaveFormData = z.infer<typeof applyLeaveSchema>;

export const approveLeaveSchema = z.object({
  status: z.enum(["approved", "rejected"]),
  comments: z.string().max(500, "Comments must be less than 500 characters").optional(),
});

export type ApproveLeaveFormData = z.infer<typeof approveLeaveSchema>;

// Profile Schemas
export const updateProfileSchema = z.object({
  firstName: z.string().min(2, "First name must be at least 2 characters"),
  lastName: z.string().min(2, "Last name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  personalEmail: z.union([z.string().email("Invalid personal email"), z.literal("")]).optional(),
  phone: z.string().min(10, "Invalid phone number"),
  alternatePhone: z
    .string()
    .min(7, "Invalid phone number")
    .or(z.literal(""))
    .optional(),
  dateOfBirth: z.string().optional(),
  employeeId: z.string().min(1, "Employee ID is required"),
  department: z.string().min(1, "Department is required"),
  group: z.string().min(1, "Group is required"),
  office: z.string().min(1, "Office is required"),
  designation: z.string().min(1, "Designation is required"),
  team: z.string().min(1, "Team is required").optional(),
  reportingManager: z.string().min(1, "Reporting manager is required"),
  lineManager: z.string().optional(),
  joinDate: z.string().optional(),
  shiftId: z.string().optional(),
  status: z.enum(["probation", "permanent", "Trainee"]).optional(),
  totalExperience: z.number().min(0).optional(),
  organizationExperience: z.number().min(0).optional(),
  probationEndDate: z.string().optional(),
  timeZone: z.string().optional(),
  address: z.string().max(300, "Address must be less than 300 characters").optional(),
});

export type UpdateProfileFormData = z.infer<typeof updateProfileSchema>;

export const updateSkillsSchema = z.object({
  skills: z.array(
    z.object({
      name: z.string().min(1, "Skill name is required"),
      level: z.enum(["beginner", "intermediate", "advanced", "expert"]),
    })
  ),
});

export type UpdateSkillsFormData = z.infer<typeof updateSkillsSchema>;

// Report Schemas
export const generateReportSchema = z.object({
  reportType: z.enum(["attendance", "leave", "workHours"]),
  fromDate: z.string().refine((val) => !isNaN(Date.parse(val)), "Invalid date"),
  toDate: z.string().refine((val) => !isNaN(Date.parse(val)), "Invalid date"),
  department: z.string().optional(),
  employee: z.string().optional(),
  format: z.enum(["csv", "pdf", "xlsx"]).default("pdf"),
});

export type GenerateReportFormData = z.infer<typeof generateReportSchema>;

// Shift Management Schemas
export const createShiftSchema = z.object({
  name: z.string().min(2, "Shift name is required"),
  startTime: z.string().regex(/^([0-1]\d|2[0-3]):[0-5]\d$/, "Invalid time format"),
  endTime: z.string().regex(/^([0-1]\d|2[0-3]):[0-5]\d$/, "Invalid time format"),
  breakDuration: z.number().min(0, "Break duration must be positive"),
  timeZone: z.string().min(1, "Time zone is required"),
  applicableGroups: z.array(z.string()).min(1, "At least one group is required"),
});

export type CreateShiftFormData = z.infer<typeof createShiftSchema>;

// Holiday Management Schemas
export const createHolidaySchema = z.object({
  name: z.string().min(2, "Holiday name is required"),
  date: z.string().refine((val) => !isNaN(Date.parse(val)), "Invalid date"),
  type: z.enum(["national", "state", "regional", "custom"]),
  applicableGroups: z.array(z.string()).min(1, "At least one group is applicable"),
  applicableOffices: z.array(z.string()).min(1, "At least one office is applicable"),
});

export type CreateHolidayFormData = z.infer<typeof createHolidaySchema>;

// Leave Type Configuration Schemas
export const configureLeaveTypeSchema = z.object({
  type: z.enum([
    "privilege",
    "optional",
    "paternity",
    "maternity",
    "bereavement",
    "compensation",
    "loss_of_pay",
  ]),
  maxDaysPerYear: z.number().min(0, "Days must be positive"),
  carryForwardDays: z.number().min(0, "Days must be positive"),
  requiresApproval: z.boolean().default(true),
  applicableTo: z.array(z.enum(["permanent", "Trainee", "probation"])),
});

export type ConfigureLeaveTypeFormData = z.infer<typeof configureLeaveTypeSchema>;

// Alert/Notification Preference Schemas
export const updateNotificationPreferencesSchema = z.object({
  emailNotifications: z.boolean().default(true),
  msTeamsNotifications: z.boolean().default(true),
  inAppNotifications: z.boolean().default(true),
  alertTypes: z.object({
    missingAttendance: z.boolean().default(true),
    leaveApprovalStatus: z.boolean().default(true),
    attendanceUpdates: z.boolean().default(true),
    administratorNotices: z.boolean().default(true),
    leaveReminders: z.boolean().default(true),
  }),
});

export type UpdateNotificationPreferencesFormData = z.infer<
  typeof updateNotificationPreferencesSchema
>;
