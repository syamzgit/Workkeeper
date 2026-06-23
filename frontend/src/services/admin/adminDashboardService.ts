import { APIResponse } from "@/types";
import { getPendingLeaveApprovals, getLeaveApprovalStats } from "./leaveApprovalService";
import { getRecentAuditLogs } from "./auditLogService";
import employees from "@/data/mockEmployees.json";
import attendanceData from "@/data/mockAttendance.json";

export interface AdminDashboardData {
  pendingApprovals: number;
  employeesPresentToday: number;
  lateArrivals: number;
  onLeave: number;
  recentActivities: any[];
  leaveStats: {
    pending: number;
    approved: number;
    rejected: number;
    total: number;
  };
}

/**
 * Get admin dashboard data with summary statistics
 */
export async function getAdminDashboardData(): Promise<APIResponse<AdminDashboardData>> {
  try {
    // Get pending leave approvals
    const pendingLeavesRes = await getPendingLeaveApprovals();
    const pendingApprovals = pendingLeavesRes.success ? pendingLeavesRes.data.length : 0;

    // Get leave approval stats
    const leaveStatsRes = await getLeaveApprovalStats();
    const leaveStats = leaveStatsRes.success
      ? leaveStatsRes.data
      : { pending: 0, approved: 0, rejected: 0, total: 0 };

    // Get recent audit logs (system activities)
    const recentActivityRes = await getRecentAuditLogs(5);
    const recentActivities = recentActivityRes.success ? recentActivityRes.data : [];

    // Calculate attendance statistics for today
    const today = new Date().toISOString().split("T")[0];
    const todayAttendance = (
      attendanceData as any[]
    ).filter((a) => a.date === today);

    const presentCount = todayAttendance.filter(
      (a) => a.status === "present" || a.status === "wfh",
    ).length;

    const lateArrivals = todayAttendance.filter((a) => {
      if (!a.inTime) return false;
      const [hours, minutes] = a.inTime.split(":").map(Number);
      return hours >= 9 || (hours === 9 && minutes >= 0); // Assume 9:00 is the start time
    }).length;

    const onLeaveCount = (employees as any[]).filter((e) => e.status === "on_leave")
      .length;

    const dashboardData: AdminDashboardData = {
      pendingApprovals,
      employeesPresentToday: Math.max(0, presentCount),
      lateArrivals,
      onLeave: onLeaveCount,
      recentActivities: recentActivities.map((log) => ({
        id: log.id,
        action: log.action,
        entity: log.entity,
        timestamp: log.timestamp,
        user: log.changedBy,
      })),
      leaveStats,
    };

    return delay({
      success: true,
      data: dashboardData,
    });
  } catch (error: any) {
    return delay({
      success: false,
      data: null as any,
      error: error.message || "Failed to fetch admin dashboard data",
    });
  }
}

/**
 * Get employee management summary
 */
export async function getEmployeeManagementSummary(): Promise<
  APIResponse<{
    total: number;
    active: number;
    inactive: number;
    onLeave: number;
    contractors: number;
  }>
> {
  try {
    const empData = employees as any[];
    const summary = {
      total: empData.length,
      active: empData.filter((e) => e.status === "active").length,
      inactive: empData.filter((e) => e.status === "inactive").length,
      onLeave: empData.filter((e) => e.status === "on_leave").length,
      contractors: empData.filter((e) => e.isTrainee).length,
    };

    return delay({
      success: true,
      data: summary,
    });
  } catch (error: any) {
    return delay({
      success: false,
      data: null as any,
      error: error.message || "Failed to fetch employee management summary",
    });
  }
}

/**
 * Get attendance summary for admin
 */
export async function getAttendanceSummary(): Promise<
  APIResponse<{
    presentToday: number;
    absentToday: number;
    wfhToday: number;
    lateArrivals: number;
    averageWorkingHours: number;
  }>
> {
  try {
    const today = new Date().toISOString().split("T")[0];
    const todayAttendance = (
      attendanceData as any[]
    ).filter((a) => a.date === today);

    const presentToday = todayAttendance.filter(
      (a) => a.status === "present",
    ).length;
    const absentToday = todayAttendance.filter(
      (a) => a.status === "absent",
    ).length;
    const wfhToday = todayAttendance.filter(
      (a) => a.status === "wfh",
    ).length;

    const lateArrivals = todayAttendance.filter((a) => {
      if (!a.inTime) return false;
      const time = new Date(`2000-01-01 ${a.inTime}`);
      const startTime = new Date("2000-01-01 09:00");
      return time > startTime;
    }).length;

    const avgWorkingHours =
      todayAttendance.length > 0
        ? todayAttendance.reduce((sum, a) => sum + (a.workingHours || 0), 0) /
          todayAttendance.length
        : 0;

    return delay({
      success: true,
      data: {
        presentToday,
        absentToday,
        wfhToday,
        lateArrivals,
        averageWorkingHours: Math.round(avgWorkingHours * 10) / 10,
      },
    });
  } catch (error: any) {
    return delay({
      success: false,
      data: null as any,
      error: error.message || "Failed to fetch attendance summary",
    });
  }
}

function delay<T>(result: T, ms = 300): Promise<T> {
  return new Promise((res) => setTimeout(() => res(result), ms));
}
