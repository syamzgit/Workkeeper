import { AttendanceRecord, AttendanceSummary, Shift } from "@/types";
import { auditLogService } from "./auditLogService";
import { employeeService } from "./employeeService";
import { holidayService } from "./holidayService";
import { pushNotification } from "./notificationService";

const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));

export type AttendanceInput = {
  employeeId: string;
  employeeName: string;
  date: string;
  shift: string;
  inTime: string | null;
  outTime: string | null;
  workingFromHome?: boolean;
  location?: string | null;
  notes?: string;
  actorEmployeeId: string;
  actorName: string;
  actorRole?: string;
};

type AttendanceValidationResult = {
  warnings: string[];
  shift: Shift;
  employmentStatus: "probation" | "permanent" | "Trainee";
};

type PunchLog = {
  id: string;
  employeeId: string;
  date: string;
  time: string;
  type: "in" | "out";
  source: "biometric" | "manual";
  gate?: string;
};

export type NextAction = "in" | "out";

const mockShifts: Shift[] = [
  {
    id: "General_shift",
    name: "General",
    startTime: "09:00",
    endTime: "18:00",
    breakDuration: 60,
    timeZone: "IST",
    applicableGroups: ["Tech", "Operations", "Admin"],
    appliesToStatuses: ["permanent", "probation", "Trainee"],
    createdDate: "2026-01-01",
  },
  {
    id: "evening_shift",
    name: "Evening",
    startTime: "15:00",
    endTime: "23:30",
    breakDuration: 45,
    timeZone: "IST",
    applicableGroups: ["Tech", "Operations"],
    appliesToStatuses: ["permanent", "Trainee"],
    createdDate: "2026-01-01",
  },
  {
    id: "night_shift",
    name: "Night",
    startTime: "21:00",
    endTime: "06:00",
    breakDuration: 60,
    timeZone: "IST",
    applicableGroups: ["Tech"],
    appliesToStatuses: ["permanent", "Trainee"],
    isOvernight: true,
    createdDate: "2026-01-01",
  },
];

const punchLogs: PunchLog[] = [
  {
    id: "punch_1",
    employeeId: "EMP001",
    date: "2026-03-18",
    time: "09:05",
    type: "in",
    source: "biometric",
    gate: "Main Gate",
  },
  {
    id: "punch_2",
    employeeId: "EMP001",
    date: "2026-03-18",
    time: "13:00",
    type: "out",
    source: "biometric",
    gate: "Main Gate",
  },
  {
    id: "punch_3",
    employeeId: "EMP001",
    date: "2026-03-18",
    time: "13:45",
    type: "in",
    source: "biometric",
    gate: "Main Gate",
  },
  {
    id: "punch_4",
    employeeId: "EMP001",
    date: "2026-03-18",
    time: "18:30",
    type: "out",
    source: "biometric",
    gate: "Main Gate",
  },
  {
    id: "punch_5",
    employeeId: "EMP002",
    date: "2026-03-18",
    time: "08:58",
    type: "in",
    source: "biometric",
    gate: "South Gate",
  },
  {
    id: "punch_6",
    employeeId: "EMP002",
    date: "2026-03-18",
    time: "17:45",
    type: "out",
    source: "biometric",
    gate: "South Gate",
  },
  {
    id: "punch_7",
    employeeId: "EMP003",
    date: "2026-03-18",
    time: "09:20",
    type: "in",
    source: "biometric",
    gate: "Main Gate",
  },
];

let mockAttendanceRecords: AttendanceRecord[] = [
  {
    id: "att_1",
    employeeId: "EMP001",
    employeeName: "John Doe",
    date: "2026-03-18",
    inTime: "09:05",
    outTime: "18:30",
    status: "present",
    workingHours: 8.42,
    source: "biometric",
    shift: "General_shift",
    notes: "Imported from punch machine",
    location: "Main Gate",
  },
  {
    id: "att_2",
    employeeId: "EMP001",
    employeeName: "John Doe",
    date: "2026-03-17",
    inTime: "09:10",
    outTime: null,
    status: "present",
    workingHours: 0,
    source: "manual",
    shift: "General_shift",
    workingFromHome: true,
    location: "home",
    notes: "Working remotely",
  },
  {
    id: "att_3",
    employeeId: "EMP002",
    employeeName: "Alice Johnson",
    date: "2026-03-18",
    inTime: "08:58",
    outTime: "17:45",
    status: "present",
    workingHours: 7.78,
    source: "biometric",
    shift: "General_shift",
    location: "South Gate",
  },
  {
    id: "att_4",
    employeeId: "EMP003",
    employeeName: "Bob Smith",
    date: "2026-03-18",
    inTime: "09:20",
    outTime: null,
    status: "present",
    workingHours: 0,
    source: "biometric",
    shift: "General_shift",
    location: "Main Gate",
  },
  {
    id: "att_5",
    employeeId: "EMP001",
    employeeName: "John Doe",
    date: "2026-03-14",
    inTime: "09:00",
    outTime: "18:15",
    status: "present",
    workingHours: 8.25,
    source: "manual",
    shift: "General_shift",
    location: "office",
  },
  {
    id: "att_6",
    employeeId: "EMP001",
    employeeName: "John Doe",
    date: "2026-03-13",
    inTime: "09:30",
    outTime: "13:00",
    status: "half_day",
    workingHours: 2.5,
    source: "manual",
    shift: "General_shift",
    location: "office",
  },
];

function minutesSinceMidnight(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function calculateWorkingHours(inTime: string | null, outTime: string | null, shift?: Shift) {
  if (!inTime || !outTime) {
    return 0;
  }

  const inMinutes = minutesSinceMidnight(inTime);
  let outMinutes = minutesSinceMidnight(outTime);
  if (shift?.isOvernight || outMinutes < inMinutes) {
    outMinutes += 24 * 60;
  }

  const breakMinutes = shift?.breakDuration || 0;
  return Math.max(0, Math.round(((outMinutes - inMinutes - breakMinutes) / 60) * 100) / 100);
}

async function resolveEmploymentContext(employeeId: string) {
  const profile = await employeeService.getProfile(employeeId);
  return profile.professional.status;
}

async function getShiftForEmployee(employeeId: string, shiftId?: string) {
  const employee = await employeeService.getEmployeeById(employeeId);
  const employmentStatus = await resolveEmploymentContext(employeeId);

  const availableShifts = mockShifts.filter((shift) => {
    const applicableGroup =
      shift.applicableGroups.length === 0 || shift.applicableGroups.includes(employee.group);
    const applicableStatus =
      !shift.appliesToStatuses || shift.appliesToStatuses.includes(employmentStatus);
    return applicableGroup && applicableStatus;
  });

  const shift =
    availableShifts.find((item) => item.id === shiftId) ||
    availableShifts.find((item) => item.id === employee.shiftId) ||
    availableShifts[0];

  if (!shift) {
    throw new Error("No available shift configured for the employee");
  }

  return { shift, employmentStatus, employee };
}

/**
 * Determine the next expected action (IN or OUT) for an employee on a given date.
 * Rules (manual records only, biometric is ignored):
 * - No record or record has no inTime → next is IN
 * - Record has inTime but no outTime → next is OUT
 * - Record has both → considered complete, next is IN (new/edit cycle)
 */
function resolveNextAction(employeeId: string, date: string): NextAction {
  const existingRecord = mockAttendanceRecords.find(
    (record) =>
      record.employeeId === employeeId &&
      record.date === date &&
      record.source !== "biometric",
  );

  if (!existingRecord || !existingRecord.inTime) {
    return "in";
  }

  if (existingRecord.inTime && !existingRecord.outTime) {
    return "out";
  }

  return "in";
}

async function validateAttendanceInput(
  input: AttendanceInput,
  existingRecordId?: string,
): Promise<AttendanceValidationResult> {
  const { shift, employmentStatus, employee } = await getShiftForEmployee(
    input.employeeId,
    input.shift,
  );
  const warnings: string[] = [];

  const today = new Date().toISOString().split("T")[0];
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];

  // HR/Admin can edit any date; employees are restricted to today/yesterday.
  const isHrAction =
    input.actorEmployeeId !== input.employeeId &&
    input.actorRole === "admin";

  if (!isHrAction && ![today, yesterday].includes(input.date)) {
    throw new Error("Attendance can only be recorded for today or yesterday");
  }

  if (!input.inTime && !input.outTime) {
    throw new Error("At least one attendance time is required");
  }

  if (input.workingFromHome && employmentStatus === "probation") {
    throw new Error("Employees on probation are not eligible for work from home");
  }

  if (!shift.applicableGroups.includes(employee.group)) {
    throw new Error("Selected shift is not available for the employee's group");
  }

  // Invariant: the first record of the day must start with IN. An OUT-only
  // submission is allowed only when editing an existing record that already
  // has an inTime.
  if (input.outTime && !input.inTime) {
    const existingRecord = existingRecordId
      ? mockAttendanceRecords.find((r) => r.id === existingRecordId)
      : null;

    if (!existingRecord?.inTime) {
      throw new Error(
        "The first record of the day must be an IN entry. Please record IN time first.",
      );
    }
  }

  if (input.inTime && !input.outTime && !existingRecordId) {
    const existingDayRecord = mockAttendanceRecords.find(
      (record) =>
        record.employeeId === input.employeeId &&
        record.date === input.date &&
        record.source !== "biometric" &&
        record.inTime,
    );
    if (existingDayRecord) {
      warnings.push(
        "An IN entry already exists for this date. This will update the existing record.",
      );
    }
  }

  const isHoliday = await holidayService.isHoliday(input.date, employee.group, employee.office);
  const dayOfWeek = new Date(input.date).getDay();
  const isWeeklyOff = dayOfWeek === 0; // Sunday

  if (isHoliday) {
    warnings.push("WARNING: Attendance is being recorded on a holiday.");
  }

  if (isWeeklyOff) {
    warnings.push("WARNING: Attendance is being recorded on a weekly off day (Sunday).");
  }

  if (input.inTime && input.outTime) {
    const inMinutes = minutesSinceMidnight(input.inTime);
    const outMinutes = minutesSinceMidnight(input.outTime);
    if (!shift.isOvernight && outMinutes <= inMinutes) {
      throw new Error("OUT time must be after IN time for this shift");
    }
    if (shift.isOvernight && outMinutes < inMinutes) {
      warnings.push("Night shift attendance: OUT time is on the next day.");
    }
  }

  return { warnings, shift, employmentStatus };
}

async function notifyAttendanceChange(
  input: AttendanceInput,
  action: "created" | "updated" | "deleted",
  isHrUpdate = false,
  oldRecord?: AttendanceRecord | null,
) {
  if (isHrUpdate) {
    const changeDetails = oldRecord
      ? ` (Previous: IN ${oldRecord.inTime || "--"}, OUT ${oldRecord.outTime || "--"})`
      : "";

    await pushNotification({
      title: "Attendance Updated By HR/Admin",
      message: `${input.actorName} ${action} your attendance for ${input.date}.${changeDetails} Please review your attendance record.`,
      type: "warning",
      channel: "inApp",
      category: "attendance_updated",
      action: {
        label: "View Attendance",
        url: "/attendance",
      },
    });

    // HR-driven changes also dispatch an email so the employee has an
    // auditable record outside the in-app notification feed.
    await pushNotification({
      title: "Attendance Modified - Action Required",
      message: `Your attendance for ${input.date} has been ${action} by ${input.actorName} (${input.actorRole || "HR"}).${changeDetails}`,
      type: "info",
      channel: "email",
      category: "attendance_updated",
      action: {
        label: "View Attendance",
        url: "/attendance",
      },
    });
  } else {
    await pushNotification({
      title: "Attendance Updated",
      message: `Attendance ${action} for ${input.date}.`,
      type: "success",
      channel: "inApp",
      category: "missing_attendance",
      action: {
        label: "View Attendance",
        url: "/attendance",
      },
    });
  }
}

export const attendanceService = {
  getAvailableShifts: async (employeeId: string): Promise<Shift[]> => {
    await delay();
    const { employee, employmentStatus } = await getShiftForEmployee(employeeId);
    return mockShifts.filter((shift) => {
      const applicableGroup = shift.applicableGroups.includes(employee.group);
      const applicableStatus =
        !shift.appliesToStatuses || shift.appliesToStatuses.includes(employmentStatus);
      return applicableGroup && applicableStatus;
    });
  },

  getEmployeeAttendance: async (
    employeeId: string,
    startDate: string,
    endDate: string,
  ): Promise<AttendanceRecord[]> => {
    await delay();
    return mockAttendanceRecords
      .filter(
        (record) =>
          record.employeeId === employeeId &&
          record.date >= startDate &&
          record.date <= endDate,
      )
      .sort((a, b) => b.date.localeCompare(a.date));
  },

  getAttendanceWarnings: async (employeeId: string, date: string): Promise<string[]> => {
    const employee = await employeeService.getEmployeeById(employeeId);
    const warnings: string[] = [];
    if (await holidayService.isHoliday(date, employee.group, employee.office)) {
      warnings.push("This date is a configured holiday.");
    }
    const dayOfWeek = new Date(date).getDay();
    if (dayOfWeek === 0) {
      warnings.push("This date falls on a weekly off day (Sunday).");
    }
    return warnings;
  },

  /**
   * Get the next expected action (IN or OUT) for an employee on a given date.
   * Used by the UI to enforce proper IN/OUT sequencing.
   */
  getNextAction: async (employeeId: string, date: string): Promise<{
    nextAction: NextAction;
    existingRecord: AttendanceRecord | null;
    hasBiometricRecord: boolean;
  }> => {
    await delay(100);
    const nextAction = resolveNextAction(employeeId, date);
    const existingRecord = mockAttendanceRecords.find(
      (record) =>
        record.employeeId === employeeId &&
        record.date === date &&
        record.source !== "biometric",
    ) || null;
    const hasBiometricRecord = mockAttendanceRecords.some(
      (record) =>
        record.employeeId === employeeId &&
        record.date === date &&
        record.source === "biometric",
    );
    return { nextAction, existingRecord, hasBiometricRecord };
  },

  upsertManualAttendance: async (
    input: AttendanceInput,
    attendanceId?: string,
  ): Promise<{ record: AttendanceRecord; warnings: string[] }> => {
    await delay();

    const isHrUpdate = input.actorEmployeeId !== input.employeeId;
    if (isHrUpdate) {
      if (input.actorRole !== "admin") {
        throw new Error("Only HR or Admin can modify another employee's attendance");
      }
    }

    const existing = attendanceId
      ? mockAttendanceRecords.find((record) => record.id === attendanceId)
      : mockAttendanceRecords.find(
          (record) =>
            record.employeeId === input.employeeId &&
            record.date === input.date &&
            record.source !== "biometric",
        );

    if (existing && existing.source === "biometric") {
      throw new Error(
        "Biometric/punch machine attendance records cannot be edited by anyone. These are system-locked.",
      );
    }

    // Snapshot the existing record before mutation so notifyAttendanceChange
    // can include the previous values.
    const oldRecord = existing ? { ...existing } : null;

    const { warnings, shift } = await validateAttendanceInput(input, existing?.id || attendanceId);
    const workingHours = calculateWorkingHours(input.inTime, input.outTime, shift);
    const nextStatus = input.workingFromHome
      ? "wfh"
      : workingHours > 0 && workingHours < 5
        ? "half_day"
        : "present";

    const nextRecord: AttendanceRecord = {
      id: existing?.id || `att_${Date.now()}`,
      employeeId: input.employeeId,
      employeeName: input.employeeName,
      date: input.date,
      inTime: input.inTime,
      outTime: input.outTime,
      status: nextStatus,
      workingHours,
      source: "manual",
      shift: shift.id,
      workingFromHome: Boolean(input.workingFromHome),
      location: input.workingFromHome ? "home" : input.location || "office",
      notes: input.notes,
    };

    if (existing) {
      Object.assign(existing, nextRecord);
    } else {
      mockAttendanceRecords.push(nextRecord);
    }

    await auditLogService.logAction({
      action: existing ? "update" : "create",
      entity: "attendance",
      entityId: nextRecord.id,
      changedBy: input.actorEmployeeId,
      changes: {
        attendance: {
          old: oldRecord,
          new: nextRecord,
        },
      },
    });

    await notifyAttendanceChange(
      input,
      existing ? "updated" : "created",
      isHrUpdate,
      oldRecord,
    );

    return { record: nextRecord, warnings };
  },

  deleteAttendance: async (
    attendanceId: string,
    actorEmployeeId: string,
    actorName: string,
    actorRole?: string,
  ): Promise<void> => {
    await delay();
    const record = mockAttendanceRecords.find((item) => item.id === attendanceId);

    if (!record) {
      throw new Error("Attendance record not found");
    }

    if (record.source === "biometric") {
      throw new Error("Biometric/punch machine attendance records cannot be deleted");
    }

    const isSelf = actorEmployeeId === record.employeeId;
    const isHrOrAdmin = actorRole === "admin";
    if (!isSelf && !isHrOrAdmin) {
      throw new Error("Only the employee, HR, or Admin can delete attendance records");
    }

    const oldRecord = { ...record };
    mockAttendanceRecords = mockAttendanceRecords.filter((item) => item.id !== attendanceId);

    await auditLogService.logAction({
      action: "delete",
      entity: "attendance",
      entityId: attendanceId,
      changedBy: actorEmployeeId,
      changes: {
        attendance: {
          old: oldRecord,
          new: null,
        },
      },
    });

    const isHrUpdate = actorEmployeeId !== record.employeeId;
    await notifyAttendanceChange(
      {
        employeeId: record.employeeId || "",
        employeeName: record.employeeName || "",
        date: record.date,
        shift: record.shift || "General_shift",
        inTime: record.inTime,
        outTime: record.outTime,
        workingFromHome: record.workingFromHome,
        location: record.location,
        notes: record.notes,
        actorEmployeeId,
        actorName,
        actorRole,
      },
      "deleted",
      isHrUpdate,
      oldRecord,
    );
  },

  getPunchLogs: async (employeeId: string, date: string) => {
    await delay();
    return punchLogs
      .filter((log) => log.employeeId === employeeId && log.date === date)
      .sort((a, b) => a.time.localeCompare(b.time));
  },

  getAllAttendance: async (
    page = 1,
    limit = 50,
    filters?: { employeeId?: string; status?: string; date?: string },
  ): Promise<{ records: AttendanceRecord[]; total: number }> => {
    await delay();
    let filtered = [...mockAttendanceRecords];

    if (filters?.employeeId) {
      filtered = filtered.filter((record) => record.employeeId === filters.employeeId);
    }
    if (filters?.status) {
      filtered = filtered.filter((record) => record.status === filters.status);
    }
    if (filters?.date) {
      filtered = filtered.filter((record) => record.date === filters.date);
    }

    filtered.sort((a, b) => b.date.localeCompare(a.date));

    return {
      records: filtered.slice((page - 1) * limit, page * limit),
      total: filtered.length,
    };
  },

  getTodaysAttendanceSummary: async (): Promise<AttendanceSummary> => {
    await delay();
    const today = new Date().toISOString().split("T")[0];
    const todayRecords = mockAttendanceRecords.filter((record) => record.date === today);

    return {
      totalManualEntries: todayRecords.filter((record) => record.source === "manual").length,
      totalBiometricEntries: todayRecords.filter((record) => record.source === "biometric").length,
      totalSelfieEntries: todayRecords.filter((record) => record.source === "selfie").length,
      missedEntries: todayRecords.filter((record) => !record.inTime).length,
      pendingApprovals: todayRecords.filter((record) => record.outTime === null).length,
    };
  },

  getAttendanceTrends: async (employeeId: string, days = 14) => {
    await delay();
    const today = new Date();
    const result: Array<{ date: string; workingHours: number; status: string }> = [];

    for (let index = days - 1; index >= 0; index -= 1) {
      const date = new Date(today);
      date.setDate(today.getDate() - index);
      const dateString = date.toISOString().split("T")[0];
      const record = mockAttendanceRecords.find(
        (item) => item.employeeId === employeeId && item.date === dateString,
      );
      result.push({
        date: dateString,
        workingHours: record?.workingHours || 0,
        status: record?.status || "absent",
      });
    }

    return result;
  },
};

export const attendancePunchService = {
  getPunchLogs: async (employeeId: string, date: string) => attendanceService.getPunchLogs(employeeId, date),
  importPunchData: async (file: File): Promise<{ imported: number; errors: number }> => {
    await delay();
    void file;
    return { imported: 96, errors: 0 };
  },
};
