import { create } from "zustand";
import { http } from "@/lib/httpClient";

export type AuditAction = "create" | "update" | "delete" | "approve" | "reject" | "withdraw" | "apply";
export type AuditEntity = "attendance" | "leave" | "employee" | "shift" | "holiday";

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  action: AuditAction;
  entity: AuditEntity;
  entityId: string;
  performedBy: string;
  targetEmployee?: string;
  description: string;
  changes?: Record<string, { old: unknown; new: unknown }>;
}

interface BackendAuditLog {
  id: string;
  action: string;
  entity: string;
  entityId: string;
  changedById: string;
  changedByName?: string;
  timestamp: string;
  oldValues?: unknown;
}

function cap(s: string): string {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

function mapLog(l: BackendAuditLog): AuditLogEntry {
  const action = (l.action || "update").toLowerCase() as AuditAction;
  const entity = (l.entity || "employee").toLowerCase() as AuditEntity;
  return {
    id: l.id,
    timestamp: l.timestamp,
    action,
    entity,
    entityId: l.entityId,
    performedBy: l.changedByName || "System",
    description: `${cap(action)} on ${cap(entity)} record`,
    changes: (l.oldValues as Record<string, { old: unknown; new: unknown }>) || undefined,
  };
}

interface AuditStore {
  logs: AuditLogEntry[];
  loading: boolean;
  loadLogs: () => Promise<void>;
  addLog: (entry: Omit<AuditLogEntry, "id" | "timestamp">) => void;
  getLogs: () => AuditLogEntry[];
  getLogsByEntity: (entity: AuditEntity) => AuditLogEntry[];
  getLogsByEmployee: (name: string) => AuditLogEntry[];
}

export const useAuditStore = create<AuditStore>((set, get) => ({
  logs: [],
  loading: false,

  loadLogs: async () => {
    set({ loading: true });
    try {
      const { data } = await http.get<{ items: BackendAuditLog[] }>("/audit-logs", {
        params: { page: 1, pageSize: 200 },
      });
      set({ logs: (data?.items ?? []).map(mapLog), loading: false });
    } catch {
      set({ loading: false });
    }
  },

  // No backend create endpoint — audit rows are written server-side. Local only.
  addLog: (entry) => {
    set((s) => ({
      logs: [{ ...entry, id: `local_${Date.now()}`, timestamp: new Date().toISOString() }, ...s.logs],
    }));
  },

  getLogs: () => [...get().logs].sort((a, b) => b.timestamp.localeCompare(a.timestamp)),
  getLogsByEntity: (entity) => get().getLogs().filter((l) => l.entity === entity),
  getLogsByEmployee: (name) => {
    const lower = name.toLowerCase();
    return get().getLogs().filter(
      (l) => l.targetEmployee?.toLowerCase().includes(lower) || l.performedBy.toLowerCase().includes(lower),
    );
  },
}));
