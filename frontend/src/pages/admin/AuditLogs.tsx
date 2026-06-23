import { FC, useMemo, useState, useEffect } from "react";
import { Card, Badge } from "@/components/UI";
import { AccessGuard } from "@/components/AccessGuard";
import { useAuditStore, AuditEntity, AuditAction } from "@/store/auditStore";
import {
  Shield, Search, Clock, Users, Calendar, Settings, FileText,
  ChevronDown, ChevronUp, ArrowRight,
} from "lucide-react";

const ENTITY_FILTERS: { value: AuditEntity | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "attendance", label: "Attendance" },
  { value: "leave", label: "Leave" },
  { value: "employee", label: "Employee" },
  { value: "shift", label: "Shifts" },
  { value: "holiday", label: "Holidays" },
];

const entityIcon = (entity: AuditEntity) => {
  const map: Record<AuditEntity, { icon: typeof Shield; bg: string; text: string }> = {
    attendance: { icon: Clock, bg: "bg-sky-100 dark:bg-sky-900/30", text: "text-sky-600" },
    leave: { icon: FileText, bg: "bg-teal-100 dark:bg-teal-900/30", text: "text-teal-600" },
    employee: { icon: Users, bg: "bg-primary-100 dark:bg-primary-900/30", text: "text-primary-600" },
    shift: { icon: Settings, bg: "bg-amber-100 dark:bg-amber-900/30", text: "text-amber-600" },
    holiday: { icon: Calendar, bg: "bg-rose-100 dark:bg-rose-900/30", text: "text-rose-600" },
  };
  return map[entity] || map.attendance;
};

const actionBadge = (action: AuditAction): { variant: "success" | "primary" | "danger" | "warning" | "info" | "neutral"; label: string } => {
  const map: Record<AuditAction, { variant: "success" | "primary" | "danger" | "warning" | "info" | "neutral"; label: string }> = {
    create: { variant: "success", label: "Created" },
    update: { variant: "primary", label: "Updated" },
    delete: { variant: "danger", label: "Deleted" },
    approve: { variant: "success", label: "Approved" },
    reject: { variant: "danger", label: "Rejected" },
    withdraw: { variant: "warning", label: "Withdrawn" },
    apply: { variant: "info", label: "Applied" },
  };
  return map[action] || { variant: "neutral", label: action };
};

const AuditLogsContent: FC = () => {
  const auditStore = useAuditStore();

  useEffect(() => {
    useAuditStore.getState().loadLogs();
  }, []);

  const [search, setSearch] = useState("");
  const [entityFilter, setEntityFilter] = useState<AuditEntity | "all">("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [pageSize, setPageSize] = useState<number>(5);

  const allLogs = auditStore.getLogs();

  const filtered = useMemo(() => {
    let logs = allLogs;

    if (entityFilter !== "all") {
      logs = logs.filter((l) => l.entity === entityFilter);
    }

    if (search) {
      const lower = search.toLowerCase();
      logs = logs.filter(
        (l) =>
          l.description.toLowerCase().includes(lower) ||
          l.performedBy.toLowerCase().includes(lower) ||
          (l.targetEmployee?.toLowerCase().includes(lower) ?? false)
      );
    }

    if (dateFrom) {
      logs = logs.filter((l) => l.timestamp >= dateFrom + "T00:00:00Z");
    }
    if (dateTo) {
      logs = logs.filter((l) => l.timestamp <= dateTo + "T23:59:59Z");
    }

    return logs;
  }, [allLogs, entityFilter, search, dateFrom, dateTo]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Audit Logs</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Track all changes across attendance, leave, employee and configuration records
        </p>
      </div>

      {/* Filters */}
      <Card className="p-4 space-y-3">
        {/* Row 1: Search + Date range */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative sm:col-span-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input placeholder="Search by name or description..." value={search} onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500/30" />
          </div>
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} placeholder="From"
            className="px-3.5 py-2.5 text-sm border border-gray-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500/30" />
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} placeholder="To"
            className="px-3.5 py-2.5 text-sm border border-gray-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500/30" />
        </div>

        {/* Row 2: Entity filter pills */}
        <div className="flex flex-wrap gap-1.5">
          {ENTITY_FILTERS.map((f) => (
            <button key={f.value} onClick={() => setEntityFilter(f.value)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                entityFilter === f.value
                  ? "bg-slate-700 text-white shadow-sm"
                  : "bg-gray-100 dark:bg-dark-800 text-gray-500 hover:text-gray-700 dark:text-gray-400"
              }`}>
              {f.label}
            </button>
          ))}
        </div>
      </Card>

      {/* Results count + page size selector */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{filtered.length} log entries</p>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500">Show:</span>
          {([5, 10, 15, 0] as const).map((n) => (
            <button key={n} onClick={() => setPageSize(n)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                pageSize === n
                  ? "bg-slate-700 text-white"
                  : "bg-gray-100 dark:bg-dark-800 text-gray-500 hover:text-gray-700 dark:text-gray-400"
              }`}>
              {n === 0 ? "All" : n}
            </button>
          ))}
        </div>
      </div>

      {/* Log entries */}
      <div className="space-y-3">
        {filtered.length > 0 ? (
          (pageSize > 0 ? filtered.slice(0, pageSize) : filtered).map((log) => {
            const ei = entityIcon(log.entity);
            const Icon = ei.icon;
            const ab = actionBadge(log.action);
            const isExpanded = expandedId === log.id;
            const hasChanges = log.changes && Object.keys(log.changes).length > 0;

            return (
              <Card key={log.id} className="p-4">
                <div className="flex items-start gap-4">
                  <div className={`mt-0.5 rounded-lg p-2 shrink-0 ${ei.bg}`}>
                    <Icon className={`h-4 w-4 ${ei.text}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <Badge variant={ab.variant} size="sm">{ab.label}</Badge>
                      <Badge variant="neutral" size="sm">{log.entity}</Badge>
                      {log.targetEmployee && (
                        <span className="text-xs text-gray-500">
                          for <span className="font-medium text-gray-700 dark:text-gray-300">{log.targetEmployee}</span>
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-900 dark:text-white">{log.description}</p>
                    <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-400">
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {log.performedBy}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(log.timestamp).toLocaleString()}
                      </span>
                    </div>

                    {/* Expandable changes */}
                    {hasChanges && (
                      <button onClick={() => setExpandedId(isExpanded ? null : log.id)}
                        className="mt-2 flex items-center gap-1 text-xs text-slate-600 dark:text-slate-400 hover:underline">
                        {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                        {isExpanded ? "Hide changes" : "View changes"}
                      </button>
                    )}
                    {isExpanded && log.changes && (
                      <div className="mt-2 rounded-lg bg-gray-50 dark:bg-dark-800 p-3 space-y-1.5">
                        {Object.entries(log.changes).map(([field, { old: oldVal, new: newVal }]) => (
                          <div key={field} className="flex items-center gap-2 text-xs">
                            <span className="font-medium text-gray-600 dark:text-gray-400 min-w-[80px]">{field}:</span>
                            <span className="text-rose-600 line-through">{String(oldVal)}</span>
                            <ArrowRight className="h-3 w-3 text-gray-400" />
                            <span className="text-emerald-600 font-medium">{String(newVal)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            );
          })
        ) : (
          <Card className="p-16">
            <div className="text-center">
              <Shield className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">No audit logs found</p>
              <p className="text-sm text-gray-400 mt-1">
                {search || entityFilter !== "all" || dateFrom || dateTo
                  ? "Try adjusting your filters."
                  : "Changes to records will appear here."}
              </p>
            </div>
          </Card>
        )}

        {/* Truncation notice */}
        {pageSize > 0 && filtered.length > pageSize && (
          <p className="text-center text-xs text-gray-400 pt-2">
            Showing {pageSize} of {filtered.length} entries ·{" "}
            <button onClick={() => setPageSize(0)} className="text-slate-600 dark:text-slate-400 hover:underline font-medium">Show all</button>
          </p>
        )}
      </div>
    </div>
  );
};

const AuditLogs: FC = () => (
  <AccessGuard roles={["admin"]} fallback="redirect">
    <AuditLogsContent />
  </AccessGuard>
);

export default AuditLogs;
