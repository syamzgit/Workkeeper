// Pure frontend admin services - no API calls
// Re-exports mock admin services directly

export { authenticateAdmin, validateAdminToken, logoutAdmin } from "./adminAuthService";
export {
  getPendingLeaveApprovals,
  getAllLeaves,
  getEmployeeLeaves,
  approveLeave,
  rejectLeave,
  getLeaveApprovalStats,
} from "./leaveApprovalService";
export {
  getAuditLogs,
  getEntityAuditLogs,
  getUserAuditLogs,
  getRecentAuditLogs,
  deleteAuditLog,
} from "./auditLogService";
export {
  getAdminDashboardData,
  getEmployeeManagementSummary,
  getAttendanceSummary,
} from "./adminDashboardService";
