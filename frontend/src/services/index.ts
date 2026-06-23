// ============== CENTRALIZED SERVICE EXPORTS ==============
// API_MODE=mock  → services use local in-memory mock data
// API_MODE=real  → services call the .NET WebAPI via httpClient
//
// Auth is always handled through authService (never mockApi.login directly).

export { authService } from "./authService";
export { employeeService } from "./employeeService";
export { attendanceService, attendancePunchService } from "./attendanceService";
export { leaveService } from "./leaveService";
export { auditLogService } from "./auditLogService";
export { adminService } from "./organizationService";
export { holidayService } from "./holidayService";
export { skillService } from "./skillService";
export * as notificationService from "./notificationService";
export * as reportService from "./reportService";
