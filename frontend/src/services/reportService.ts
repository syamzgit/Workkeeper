import {
  AttendanceReport,
  LeaveReport,
  WorkHoursReport,
  APIResponse,
} from "@/types";

function delay<T>(result: T, ms = 500): Promise<T> {
  return new Promise((res) => setTimeout(() => res(result), ms));
}

/**
 * Generate attendance report
 */
export async function generateAttendanceReport(
  _filters?: {
    department?: string;
    team?: string;
    dateRange?: { start: string; end: string };
  }
): Promise<APIResponse<AttendanceReport[]>> {
  void _filters;
  const data: AttendanceReport[] = [
    {
      employeeId: "EMP001",
      employeeName: "John Doe",
      totalDays: 22,
      presentDays: 20,
      absentDays: 1,
      wfhDays: 1,
      halfDays: 0,
      averageWorkingHours: 8.2,
      lateCheckInDays: 3,
      earlyCheckOutDays: 2,
    },
    {
      employeeId: "EMP002",
      employeeName: "Alice Johnson",
      totalDays: 22,
      presentDays: 21,
      absentDays: 0,
      wfhDays: 1,
      halfDays: 0,
      averageWorkingHours: 8.5,
      lateCheckInDays: 1,
      earlyCheckOutDays: 0,
    },
  ];

  return delay({ success: true, data });
}

/**
 * Generate leave report
 */
export async function generateLeaveReport(
  _filters?: {
    department?: string;
    leaveType?: string;
    dateRange?: { start: string; end: string };
  }
): Promise<APIResponse<LeaveReport[]>> {
  void _filters;
  const data: LeaveReport[] = [
    {
      employeeId: "EMP001",
      employeeName: "John Doe",
      type: "Privilege Leave",
      totalLeaves: 30,
      usedLeaves: 5,
      remainingLeaves: 25,
      carryForwardLeaves: 0,
      expiringLeaves: 0,
    },
    {
      employeeId: "EMP002",
      employeeName: "Alice Johnson",
      type: "Privilege Leave",
      totalLeaves: 30,
      usedLeaves: 3,
      remainingLeaves: 27,
      carryForwardLeaves: 2,
      expiringLeaves: 1,
    },
  ];

  return delay({ success: true, data });
}

/**
 * Generate work hours report
 */
export async function generateWorkHoursReport(
  _filters?: {
    department?: string;
    team?: string;
    week?: string;
  }
): Promise<APIResponse<WorkHoursReport[]>> {
  void _filters;
  const data: WorkHoursReport[] = [
    {
      employeeId: "EMP001",
      employeeName: "John Doe",
      week: "Week 1, March 2026",
      totalHours: 40,
      productiveHours: 38,
      officeHours: 32,
      wfhHours: 8,
    },
    {
      employeeId: "EMP002",
      employeeName: "Alice Johnson",
      week: "Week 1, March 2026",
      totalHours: 41,
      productiveHours: 39,
      officeHours: 36,
      wfhHours: 5,
    },
  ];

  return delay({ success: true, data });
}

/**
 * Generate attendance trends data for charts
 */
export async function generateAttendanceTrends(
  days: number = 30
): Promise<APIResponse<Array<{ date: string; present: number; absent: number; wfh: number }>>> {
  const data = [];
  const today = new Date();

  for (let i = days; i > 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);

    data.push({
      date: date.toISOString().split("T")[0],
      present: Math.floor(Math.random() * 8) + 6,
      absent: Math.floor(Math.random() * 2) + 1,
      wfh: Math.floor(Math.random() * 3) + 1,
    });
  }

  return delay({ success: true, data });
}

/**
 * Generate leave patterns data for charts
 */
export async function generateLeavePatterns(
  period: number = 12
): Promise<APIResponse<Array<{ month: string; leaves: number }>>> {
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];

  const data = months.slice(-period).map(month => ({
    month,
    leaves: Math.floor(Math.random() * 10) + 2,
  }));

  return delay({ success: true, data });
}

/**
 * Export report as CSV
 */
export async function exportReportAsCSV(
  reportType: "attendance" | "leave" | "workhours",
  data: any[]
): Promise<APIResponse<string>> {
  let csv = "";

  if (reportType === "attendance") {
    csv = "Employee ID,Employee Name,Total Days,Present Days,Not Marked Days,WFH Days,Avg Hours,Late Checkins,Early Checkouts\n";
    data.forEach((row: any) => {
      csv += `${row.employeeId},${row.employeeName},${row.totalDays},${row.presentDays},${row.absentDays},${row.wfhDays},${row.averageWorkingHours},${row.lateCheckInDays},${row.earlyCheckOutDays}\n`;
    });
  } else if (reportType === "leave") {
    csv = "Employee ID,Employee Name,Leave Type,Total,Used,Remaining,Carry Forward,Expiring\n";
    data.forEach((row: any) => {
      csv += `${row.employeeId},${row.employeeName},${row.type},${row.totalLeaves},${row.usedLeaves},${row.remainingLeaves},${row.carryForwardLeaves},${row.expiringLeaves}\n`;
    });
  } else if (reportType === "workhours") {
    csv = "Employee ID,Employee Name,Week,Total Hours,Overtime,Productive,Office,WFH\n";
    data.forEach((row: any) => {
      csv += `${row.employeeId},${row.employeeName},${row.week},${row.totalHours},${row.overtimeHours},${row.productiveHours},${row.officeHours},${row.wfhHours}\n`;
    });
  }

  return delay({
    success: true,
    data: csv,
    message: "Report exported successfully"
  });
}
