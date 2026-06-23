import { AuditLog } from "@/types";

const delay = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));

// Mock audit logs
const mockAuditLogs: AuditLog[] = [
  {
    id: "audit_1",
    action: "update",
    entity: "attendance",
    entityId: "att_1",
    changedBy: "ADMIN001",
    changes: {
      outTime: { old: "18:00", new: "18:30" },
      workingHours: { old: 8, new: 8.5 },
    },
    timestamp: "2026-03-10T14:30:00",
    ipAddress: "192.168.1.100",
  },
  {
    id: "audit_2",
    action: "create",
    entity: "leave",
    entityId: "leave_2",
    changedBy: "EMP002",
    changes: {
      status: { old: null, new: "pending" },
      type: { old: null, new: "optional" },
    },
    timestamp: "2026-03-08T09:15:00",
    ipAddress: "192.168.1.105",
  },
  {
    id: "audit_3",
    action: "update",
    entity: "profile",
    entityId: "EMP001",
    changedBy: "ADMIN001",
    changes: {
      designation: { old: "Software Engineer", new: "Senior Software Engineer" },
      department: { old: "Engineering", new: "Engineering" },
    },
    timestamp: "2026-03-07T10:45:00",
    ipAddress: "192.168.1.101",
  },
];

// Audit Log Service
export const auditLogService = {
  // Get all audit logs with filters
  getAuditLogs: async (
    page = 1,
    limit = 50,
    filters?: {
      employeeId?: string;
      entity?: string;
      action?: string;
      startDate?: string;
      endDate?: string;
    }
  ): Promise<{ logs: AuditLog[]; total: number }> => {
    await delay();
    let filtered = mockAuditLogs;

    if (filters?.employeeId) {
      filtered = filtered.filter((log) => log.changedBy.includes(filters.employeeId || ""));
    }
    if (filters?.entity) {
      filtered = filtered.filter((log) => log.entity === filters.entity);
    }
    if (filters?.action) {
      filtered = filtered.filter((log) => log.action === filters.action);
    }
    if (filters?.startDate) {
      filtered = filtered.filter((log) => log.timestamp >= filters.startDate!);
    }
    if (filters?.endDate) {
      filtered = filtered.filter((log) => log.timestamp <= filters.endDate!);
    }

    // Sort by timestamp descending (most recent first)
    filtered.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    const total = filtered.length;
    const logs = filtered.slice((page - 1) * limit, page * limit);
    return { logs, total };
  },

  // Get audit logs for a specific entity
  getEntityAuditLogs: async (entityId: string, entity: string): Promise<AuditLog[]> => {
    await delay();
    return mockAuditLogs
      .filter((log) => log.entityId === entityId && log.entity === entity)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  },

  // Log an action
  logAction: async (auditData: Omit<AuditLog, "id" | "timestamp">): Promise<AuditLog> => {
    await delay();
    const newLog: AuditLog = {
      ...auditData,
      id: `audit_${Math.random()}`,
      timestamp: new Date().toISOString(),
    };
    mockAuditLogs.push(newLog);
    return newLog;
  },

  // Get audit logs by employee
  getEmployeeAuditLogs: async (employeeId: string): Promise<AuditLog[]> => {
    await delay();
    return mockAuditLogs
      .filter(
        (log) =>
          log.changedBy === employeeId ||
          log.entityId.includes(employeeId)
      )
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  },

  // Get summary statistics
  getAuditSummary: async (startDate?: string, endDate?: string): Promise<any> => {
    await delay();
    let filtered = mockAuditLogs;
    if (startDate) {
      filtered = filtered.filter((log) => log.timestamp >= startDate);
    }
    if (endDate) {
      filtered = filtered.filter((log) => log.timestamp <= endDate);
    }

    const summary = {
      totalActions: filtered.length,
      byEntity: {
        attendance: filtered.filter((l) => l.entity === "attendance").length,
        leave: filtered.filter((l) => l.entity === "leave").length,
        profile: filtered.filter((l) => l.entity === "profile").length,
        employee: filtered.filter((l) => l.entity === "employee").length,
      },
      byAction: {
        create: filtered.filter((l) => l.action === "create").length,
        update: filtered.filter((l) => l.action === "update").length,
        delete: filtered.filter((l) => l.action === "delete").length,
      },
    };

    return summary;
  },

  // Export audit logs
  exportAuditLogs: async (format: "csv" | "json" = "csv"): Promise<Blob> => {
    await delay();
    const data = mockAuditLogs;
    if (format === "csv") {
      const csvRows = [
        ["id", "action", "entity", "entityId", "changedBy", "timestamp"].join(","),
        ...data.map((log) =>
          [
            log.id,
            log.action,
            log.entity,
            log.entityId,
            log.changedBy,
            log.timestamp,
          ].join(","),
        ),
      ];
      return new Blob([csvRows.join("\n")], { type: "text/csv" });
    }

    const jsonString = JSON.stringify(data, null, 2);
    return new Blob([jsonString], { type: "application/json" });
  },
};
