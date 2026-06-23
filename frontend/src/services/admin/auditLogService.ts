import { AuditLog, APIResponse } from "@/types";

// In-memory storage for audit logs (will be replaced with backend)
const _auditLogs: AuditLog[] = [];

/**
 * Create an audit log entry for tracking system changes
 */
export async function createAuditLog(
  action: "create" | "update" | "delete",
  entity: "attendance" | "leave" | "profile" | "employee" | "leave_approval",
  entityId: string,
  changedBy: string,
  changes: Record<string, { old: any; new: any }>,
): Promise<APIResponse<AuditLog>> {
  try {
    const auditLog: AuditLog = {
      id: `audit_${Date.now()}_${Math.random()}`,
      action,
      entity,
      entityId,
      changedBy,
      changes,
      timestamp: new Date().toISOString(),
      ipAddress: "0.0.0.0", // Mock IP
    };

    _auditLogs.push(auditLog);
    return delay({
      success: true,
      data: auditLog,
      message: "Audit log created successfully",
    });
  } catch (error: any) {
    return delay({
      success: false,
      data: null as any,
      error: error.message || "Failed to create audit log",
    });
  }
}

/**
 * Get all audit logs with optional filtering
 */
export async function getAuditLogs(
  filters?: {
    action?: string;
    entity?: string;
    changedBy?: string;
    startDate?: string;
    endDate?: string;
  },
): Promise<APIResponse<AuditLog[]>> {
  try {
    let logs = [..._auditLogs];

    if (filters) {
      if (filters.action) logs = logs.filter((l) => l.action === filters.action);
      if (filters.entity) logs = logs.filter((l) => l.entity === filters.entity);
      if (filters.changedBy) logs = logs.filter((l) => l.changedBy === filters.changedBy);
      if (filters.startDate) {
        logs = logs.filter((l) => new Date(l.timestamp) >= new Date(filters.startDate!));
      }
      if (filters.endDate) {
        logs = logs.filter((l) => new Date(l.timestamp) <= new Date(filters.endDate!));
      }
    }

    // Sort by timestamp descending (newest first)
    logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return delay({
      success: true,
      data: logs,
    });
  } catch (error: any) {
    return delay({
      success: false,
      data: [],
      error: error.message || "Failed to fetch audit logs",
    });
  }
}

/**
 * Get audit logs for a specific entity
 */
export async function getEntityAuditLogs(
  entityId: string,
): Promise<APIResponse<AuditLog[]>> {
  try {
    const logs = _auditLogs.filter((l) => l.entityId === entityId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return delay({
      success: true,
      data: logs,
    });
  } catch (error: any) {
    return delay({
      success: false,
      data: [],
      error: error.message || "Failed to fetch audit logs",
    });
  }
}

/**
 * Get audit logs for a specific user
 */
export async function getUserAuditLogs(
  userId: string,
): Promise<APIResponse<AuditLog[]>> {
  try {
    const logs = _auditLogs.filter((l) => l.changedBy === userId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return delay({
      success: true,
      data: logs,
    });
  } catch (error: any) {
    return delay({
      success: false,
      data: [],
      error: error.message || "Failed to fetch audit logs",
    });
  }
}

/**
 * Get recent audit logs (for admin dashboard)
 */
export async function getRecentAuditLogs(
  limit: number = 10,
): Promise<APIResponse<AuditLog[]>> {
  try {
    const logs = _auditLogs
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, limit);

    return delay({
      success: true,
      data: logs,
    });
  } catch (error: any) {
    return delay({
      success: false,
      data: [],
      error: error.message || "Failed to fetch recent audit logs",
    });
  }
}

/**
 * Delete audit log (admin only - dangerous operation)
 */
export async function deleteAuditLog(
  auditLogId: string,
): Promise<APIResponse<boolean>> {
  try {
    const index = _auditLogs.findIndex((l) => l.id === auditLogId);
    if (index > -1) {
      _auditLogs.splice(index, 1);
      return delay({
        success: true,
        data: true,
        message: "Audit log deleted successfully",
      });
    }
    return delay({
      success: false,
      data: false,
      error: "Audit log not found",
    });
  } catch (error: any) {
    return delay({
      success: false,
      data: false,
      error: error.message || "Failed to delete audit log",
    });
  }
}

function delay<T>(result: T, ms = 300): Promise<T> {
  return new Promise((res) => setTimeout(() => res(result), ms));
}
