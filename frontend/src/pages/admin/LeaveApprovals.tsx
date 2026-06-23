import { FC, useMemo, useState, useCallback, useEffect } from "react";
import { Card, Badge, Pagination } from "@/components/UI";
import { SearchableSelect } from "@/components/SearchableSelect";
import { AccessGuard } from "@/components/AccessGuard";
import { useEmployeeStore } from "@/store/employeeStore";
import { useLeaveStore, LEAVE_TYPE_INFO } from "@/store/leaveStore";
import { DEPARTMENTS } from "@/constants/rbac";
import { CHART_COLOR_ARRAY } from "@/constants/statusLabels";
import { Calendar, Users, Search, Filter, ChevronLeft, ChevronRight, BarChart2 } from "lucide-react";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const AdminLeaveOverviewContent: FC = () => {
  const leaveStore = useLeaveStore();
  const employees = useEmployeeStore((s) => s.employees);

  useEffect(() => {
    useLeaveStore.getState().loadLeaves();
  }, []);
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected" | "withdrawn">("all");
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState<"calendar" | "table">("calendar");
  const pageSize = 10;

  // Calendar state
  const now = new Date();
  const [calMonth, setCalMonth] = useState(now.getMonth());
  const [calYear, setCalYear] = useState(now.getFullYear());
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const allLeaves = leaveStore.getAllLeaves();

  // Build employee department map
  const empDeptMap = useMemo(() => {
    const map = new Map<string, string>();
    employees.forEach((e) => map.set(e.employeeId, e.department));
    return map;
  }, [employees]);

  // Filter leaves by department
  const deptFilteredLeaves = useMemo(() => {
    if (!deptFilter) return allLeaves;
    return allLeaves.filter((l) => empDeptMap.get(l.employeeId) === deptFilter);
  }, [allLeaves, deptFilter, empDeptMap]);

  const filteredLeaves = useMemo(() => {
    let leaves = deptFilteredLeaves;
    if (filter !== "all") leaves = leaves.filter((l) => l.status === filter);
    if (search) {
      const term = search.toLowerCase();
      leaves = leaves.filter((l) => l.employeeName.toLowerCase().includes(term) || l.type.toLowerCase().includes(term));
    }
    return leaves;
  }, [deptFilteredLeaves, filter, search]);

  const counts = useMemo(() => ({
    all: deptFilteredLeaves.length,
    pending: deptFilteredLeaves.filter((l) => l.status === "pending").length,
    approved: deptFilteredLeaves.filter((l) => l.status === "approved").length,
    rejected: deptFilteredLeaves.filter((l) => l.status === "rejected").length,
    withdrawn: deptFilteredLeaves.filter((l) => l.status === "withdrawn").length,
  }), [deptFilteredLeaves]);

  // ── Calendar data ──
  const calendarDays = useMemo(() => {
    const firstDay = new Date(calYear, calMonth, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const days: { day: number; dateStr: string; leaves: typeof deptFilteredLeaves }[] = [];

    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${calYear}-${String(calMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const dayLeaves = deptFilteredLeaves.filter((l) => l.startDate <= dateStr && l.endDate >= dateStr);
      days.push({ day: d, dateStr, leaves: dayLeaves });
    }

    return { firstDay, daysInMonth, days };
  }, [calYear, calMonth, deptFilteredLeaves]);

  // Monthly summary stats
  const monthSummary = useMemo(() => {
    const monthStart = `${calYear}-${String(calMonth + 1).padStart(2, "0")}-01`;
    const monthEnd = `${calYear}-${String(calMonth + 1).padStart(2, "0")}-${String(new Date(calYear, calMonth + 1, 0).getDate()).padStart(2, "0")}`;
    const monthLeaves = deptFilteredLeaves.filter((l) => l.startDate <= monthEnd && l.endDate >= monthStart);
    return {
      total: monthLeaves.length,
      approved: monthLeaves.filter((l) => l.status === "approved").length,
      pending: monthLeaves.filter((l) => l.status === "pending").length,
      rejected: monthLeaves.filter((l) => l.status === "rejected").length,
      totalDays: monthLeaves.filter((l) => l.status === "approved").reduce((s, l) => s + l.days, 0),
    };
  }, [deptFilteredLeaves, calYear, calMonth]);

  // Leaves for selected day
  const selectedDayLeaves = useMemo(() => {
    if (!selectedDay) return [];
    return deptFilteredLeaves.filter((l) => l.startDate <= selectedDay && l.endDate >= selectedDay);
  }, [deptFilteredLeaves, selectedDay]);

  const prevMonth = useCallback(() => {
    if (calMonth === 0) { setCalMonth(11); setCalYear((y) => y - 1); }
    else setCalMonth((m) => m - 1);
    setSelectedDay(null);
  }, [calMonth]);

  const nextMonth = useCallback(() => {
    if (calMonth === 11) { setCalMonth(0); setCalYear((y) => y + 1); }
    else setCalMonth((m) => m + 1);
    setSelectedDay(null);
  }, [calMonth]);

  const statusBadge = (status: string) => {
    const map: Record<string, "success" | "warning" | "danger" | "neutral"> = {
      approved: "success", pending: "warning", rejected: "danger", withdrawn: "neutral",
    };
    return <Badge variant={map[status] || "neutral"} dot>{status.charAt(0).toUpperCase() + status.slice(1)}</Badge>;
  };

  const todayStr = now.toISOString().split("T")[0];

  const handleDeptChange = useCallback((val: string) => {
    setDeptFilter(val);
    setCurrentPage(1);
    setSelectedDay(null);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Leave Overview</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          View all employee leave records. Leave approvals are handled by Reporting Managers.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <Card className="p-3.5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-dark-700 flex items-center justify-center">
              <BarChart2 className="h-4 w-4 text-gray-500" />
            </div>
            <div>
              <p className="text-[10px] text-gray-500 uppercase tracking-wider font-medium">Total</p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">{counts.all}</p>
            </div>
          </div>
        </Card>
        <Card className="p-3.5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center">
              <Calendar className="h-4 w-4 text-amber-600" />
            </div>
            <div>
              <p className="text-[10px] text-amber-600 uppercase tracking-wider font-medium">Pending</p>
              <p className="text-lg font-bold text-amber-600">{counts.pending}</p>
            </div>
          </div>
        </Card>
        <Card className="p-3.5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-teal-50 dark:bg-teal-900/30 flex items-center justify-center">
              <Calendar className="h-4 w-4 text-teal-600" />
            </div>
            <div>
              <p className="text-[10px] text-teal-600 uppercase tracking-wider font-medium">Approved</p>
              <p className="text-lg font-bold text-teal-600">{counts.approved}</p>
            </div>
          </div>
        </Card>
        <Card className="p-3.5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-900/30 flex items-center justify-center">
              <Calendar className="h-4 w-4 text-rose-600" />
            </div>
            <div>
              <p className="text-[10px] text-rose-600 uppercase tracking-wider font-medium">Rejected</p>
              <p className="text-lg font-bold text-rose-600">{counts.rejected}</p>
            </div>
          </div>
        </Card>
        <Card className="p-3.5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-dark-700 flex items-center justify-center">
              <Calendar className="h-4 w-4 text-gray-400" />
            </div>
            <div>
              <p className="text-[10px] text-gray-500 uppercase tracking-wider font-medium">Withdrawn</p>
              <p className="text-lg font-bold text-gray-500">{counts.withdrawn}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* View Toggle + Department Filter + Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex gap-1 bg-gray-100 dark:bg-dark-800 rounded-lg p-0.5">
          <button onClick={() => setViewMode("calendar")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${viewMode === "calendar" ? "bg-white dark:bg-dark-700 text-primary-600 shadow-sm" : "text-gray-500"}`}>
            Calendar
          </button>
          <button onClick={() => setViewMode("table")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${viewMode === "table" ? "bg-white dark:bg-dark-700 text-primary-600 shadow-sm" : "text-gray-500"}`}>
            Table
          </button>
        </div>

        {/* Department Filter */}
        <div className="w-48">
          <SearchableSelect
            value={deptFilter}
            onChange={handleDeptChange}
            placeholder="All Departments"
            allowCustom={false}
            options={[
              { value: "", label: "All Departments" },
              ...DEPARTMENTS.map((d) => ({ value: d, label: d })),
            ]}
          />
        </div>

        {viewMode === "table" && (
          <>
            <div className="flex items-center gap-1">
              <Filter className="h-4 w-4 text-gray-400" />
              {(["all", "pending", "approved", "rejected", "withdrawn"] as const).map((f) => (
                <button key={f} onClick={() => { setFilter(f); setCurrentPage(1); }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${filter === f ? "bg-primary-600 text-white" : "bg-gray-100 dark:bg-dark-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-dark-700"}`}>
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
            <div className="relative ml-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input placeholder="Search employee..." value={search} onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                className="pl-10 pr-4 py-2 text-sm border border-gray-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500/30" />
            </div>
          </>
        )}
      </div>

      {/* ── Calendar View ── */}
      {viewMode === "calendar" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar */}
          <Card className="p-5 lg:col-span-2">
            {/* Month navigation */}
            <div className="flex items-center justify-between mb-5">
              <button onClick={prevMonth} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors">
                <ChevronLeft className="h-5 w-5 text-gray-600 dark:text-gray-400" />
              </button>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {MONTHS[calMonth]} {calYear}
              </h3>
              <button onClick={nextMonth} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors">
                <ChevronRight className="h-5 w-5 text-gray-600 dark:text-gray-400" />
              </button>
            </div>

            {/* Monthly summary bar */}
            <div className="flex items-center gap-4 mb-4 px-2 py-2 rounded-lg bg-gray-50 dark:bg-dark-700/50 text-xs text-gray-500">
              <span className="font-medium text-gray-700 dark:text-gray-300">{monthSummary.total} requests</span>
              <span className="text-teal-600">{monthSummary.approved} approved</span>
              <span className="text-amber-600">{monthSummary.pending} pending</span>
              <span className="text-rose-600">{monthSummary.rejected} rejected</span>
              <span className="ml-auto font-semibold text-gray-700 dark:text-gray-300">{monthSummary.totalDays} leave days</span>
            </div>

            {/* Weekday headers */}
            <div className="grid grid-cols-7 gap-1 mb-1">
              {WEEKDAYS.map((d) => (
                <div key={d} className="text-center text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase py-1">
                  {d}
                </div>
              ))}
            </div>

            {/* Calendar grid */}
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: calendarDays.firstDay }).map((_, i) => (
                <div key={`empty-${i}`} className="h-16" />
              ))}

              {calendarDays.days.map(({ day, dateStr, leaves: dayLeaves }) => {
                const isToday = dateStr === todayStr;
                const isSelected = dateStr === selectedDay;
                const hasLeaves = dayLeaves.length > 0;
                const approvedCount = dayLeaves.filter((l) => l.status === "approved").length;
                const pendingCount = dayLeaves.filter((l) => l.status === "pending").length;
                const isWeekend = new Date(dateStr + "T00:00:00").getDay() === 0 || new Date(dateStr + "T00:00:00").getDay() === 6;

                return (
                  <button
                    key={dateStr}
                    onClick={() => setSelectedDay(isSelected ? null : dateStr)}
                    className={`
                      h-16 rounded-lg border text-left p-1.5 transition-all relative
                      ${isSelected
                        ? "border-primary-400 bg-primary-50 dark:bg-primary-900/20 dark:border-primary-600 ring-1 ring-primary-400/30"
                        : isToday
                          ? "border-primary-200 bg-primary-50/50 dark:border-primary-800 dark:bg-primary-950/20"
                          : hasLeaves
                            ? "border-gray-200 dark:border-dark-600 hover:border-primary-300 dark:hover:border-primary-700 hover:bg-gray-50 dark:hover:bg-dark-700/50"
                            : "border-transparent hover:bg-gray-50 dark:hover:bg-dark-700/30"
                      }
                      ${isWeekend ? "opacity-60" : ""}
                    `}
                  >
                    <span className={`text-xs font-medium ${
                      isToday ? "text-primary-700 dark:text-primary-300 font-bold" : "text-gray-700 dark:text-gray-300"
                    }`}>
                      {day}
                    </span>

                    {hasLeaves && (
                      <div className="mt-0.5 flex flex-col gap-0.5">
                        {approvedCount > 0 && (
                          <div className="flex items-center gap-0.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
                            <span className="text-[9px] text-teal-600 dark:text-teal-400 font-medium">{approvedCount}</span>
                          </div>
                        )}
                        {pendingCount > 0 && (
                          <div className="flex items-center gap-0.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                            <span className="text-[9px] text-amber-600 dark:text-amber-400 font-medium">{pendingCount}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="flex items-center gap-4 mt-4 pt-3 border-t border-gray-100 dark:border-dark-700 text-xs text-gray-500">
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-teal-500" /> Approved</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-500" /> Pending</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-primary-500" /> Today</span>
              {deptFilter && <span className="ml-auto text-primary-600 font-medium">Filtered: {deptFilter}</span>}
            </div>
          </Card>

          {/* Selected Day Detail */}
          <Card className="p-5">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Calendar className="h-4 w-4 text-primary-500" />
              {selectedDay
                ? new Date(selectedDay + "T00:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })
                : `${MONTHS[calMonth]} ${calYear} — Summary`}
            </h3>

            {selectedDay ? (
              selectedDayLeaves.length > 0 ? (
                <div className="space-y-3">
                  {selectedDayLeaves.map((leave) => {
                    const dept = empDeptMap.get(leave.employeeId);
                    return (
                      <div key={leave.id} className="rounded-xl border border-gray-100 dark:border-dark-700 p-3 hover:bg-gray-50 dark:hover:bg-dark-700/30 transition-colors">
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">{leave.employeeName}</p>
                          {statusBadge(leave.status)}
                        </div>
                        <p className="text-xs text-gray-500">
                          {LEAVE_TYPE_INFO[leave.type]?.label} &middot; {leave.startDate} to {leave.endDate} ({leave.days}d)
                        </p>
                        {dept && <p className="text-[10px] text-gray-400 mt-0.5">{dept}</p>}
                        {leave.reason && (
                          <p className="text-xs text-gray-400 mt-1 truncate cursor-help" title={leave.reason}>{leave.reason}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-10 text-center">
                  <Calendar className="h-10 w-10 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">No leave records for this date</p>
                </div>
              )
            ) : (
              /* Monthly overview when no day selected */
              <div className="space-y-4">
                <p className="text-xs text-gray-500">Click a date on the calendar to view leave details.</p>

                {/* Monthly leave type breakdown */}
                {(() => {
                  const monthStart = `${calYear}-${String(calMonth + 1).padStart(2, "0")}-01`;
                  const monthEnd = `${calYear}-${String(calMonth + 1).padStart(2, "0")}-${String(new Date(calYear, calMonth + 1, 0).getDate()).padStart(2, "0")}`;
                  const monthLeaves = deptFilteredLeaves.filter((l) => l.status === "approved" && l.startDate <= monthEnd && l.endDate >= monthStart);
                  const byType = new Map<string, number>();
                  monthLeaves.forEach((l) => {
                    const label = LEAVE_TYPE_INFO[l.type]?.label || l.type;
                    byType.set(label, (byType.get(label) || 0) + l.days);
                  });
                  const entries = Array.from(byType.entries()).sort((a, b) => b[1] - a[1]);

                  return entries.length > 0 ? (
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">Leave Type Breakdown</p>
                      {entries.map(([label, days], i) => {
                        const maxDays = entries[0][1];
                        const pct = maxDays > 0 ? (days / maxDays) * 100 : 0;
                        return (
                          <div key={label}>
                            <div className="flex items-center justify-between text-xs mb-0.5">
                              <span className="text-gray-700 dark:text-gray-300">{label}</span>
                              <span className="font-semibold text-gray-900 dark:text-white">{days}d</span>
                            </div>
                            <div className="h-2 bg-gray-100 dark:bg-dark-700 rounded-full overflow-hidden">
                              <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: CHART_COLOR_ARRAY[i % CHART_COLOR_ARRAY.length] }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-400 text-center py-6">No approved leaves this month</p>
                  );
                })()}

                {/* Upcoming pending */}
                {(() => {
                  const monthStart = `${calYear}-${String(calMonth + 1).padStart(2, "0")}-01`;
                  const monthEnd = `${calYear}-${String(calMonth + 1).padStart(2, "0")}-${String(new Date(calYear, calMonth + 1, 0).getDate()).padStart(2, "0")}`;
                  const pendingLeaves = deptFilteredLeaves.filter((l) => l.status === "pending" && l.startDate <= monthEnd && l.endDate >= monthStart);
                  return pendingLeaves.length > 0 ? (
                    <div className="mt-4 pt-3 border-t border-gray-100 dark:border-dark-700">
                      <p className="text-xs font-medium text-amber-600 mb-2">{pendingLeaves.length} Pending Request{pendingLeaves.length > 1 ? "s" : ""}</p>
                      {pendingLeaves.slice(0, 5).map((l) => (
                        <div key={l.id} className="flex items-center justify-between py-1.5 text-xs">
                          <span className="text-gray-700 dark:text-gray-300">{l.employeeName}</span>
                          <span className="text-gray-500">{l.startDate} ({l.days}d)</span>
                        </div>
                      ))}
                    </div>
                  ) : null;
                })()}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* ── Table View ── */}
      {viewMode === "table" && (() => {
        const totalPages = Math.max(1, Math.ceil(filteredLeaves.length / pageSize));
        const startIdx = (currentPage - 1) * pageSize;
        const pageData = filteredLeaves.slice(startIdx, startIdx + pageSize);

        return (
          <Card className="p-6">
            {filteredLeaves.length > 0 ? (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-200 dark:border-dark-700">
                        <th className="text-left py-3 px-3 font-semibold text-gray-600 dark:text-gray-400">Employee</th>
                        <th className="text-left py-3 px-3 font-semibold text-gray-600 dark:text-gray-400">Department</th>
                        <th className="text-left py-3 px-3 font-semibold text-gray-600 dark:text-gray-400">Type</th>
                        <th className="text-left py-3 px-3 font-semibold text-gray-600 dark:text-gray-400">Period</th>
                        <th className="text-center py-3 px-3 font-semibold text-gray-600 dark:text-gray-400">Days</th>
                        <th className="text-left py-3 px-3 font-semibold text-gray-600 dark:text-gray-400">Reason</th>
                        <th className="text-left py-3 px-3 font-semibold text-gray-600 dark:text-gray-400">Status</th>
                        <th className="text-left py-3 px-3 font-semibold text-gray-600 dark:text-gray-400">Approved By</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pageData.map((leave) => (
                        <tr key={leave.id} className="border-b border-gray-100 dark:border-dark-800 hover:bg-gray-50 dark:hover:bg-dark-800/50">
                          <td className="py-3 px-3 font-medium text-gray-900 dark:text-white">{leave.employeeName}</td>
                          <td className="py-3 px-3 text-xs text-gray-500">{empDeptMap.get(leave.employeeId) || "—"}</td>
                          <td className="py-3 px-3"><Badge variant="info" size="sm">{LEAVE_TYPE_INFO[leave.type]?.label || leave.type}</Badge></td>
                          <td className="py-3 px-3 text-xs font-mono text-gray-600 dark:text-gray-400">
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" /> {leave.startDate} → {leave.endDate}
                            </div>
                          </td>
                          <td className="py-3 px-3 text-center font-semibold">{leave.days}</td>
                          <td className="py-3 px-3 text-gray-600 dark:text-gray-400 max-w-[200px]">
                            <span className="block truncate cursor-help" title={leave.reason}>{leave.reason}</span>
                          </td>
                          <td className="py-3 px-3">{statusBadge(leave.status)}</td>
                          <td className="py-3 px-3 text-xs text-gray-500">{leave.approvedBy || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalItems={filteredLeaves.length}
                  pageSize={pageSize}
                  onPageChange={setCurrentPage}
                  className="border-t border-gray-100 dark:border-dark-700 mt-4"
                />
              </>
            ) : (
              <div className="py-16 text-center">
                <Users className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 font-medium">No leave records found</p>
                {deptFilter && <p className="text-xs text-gray-400 mt-1">Try changing the department filter</p>}
              </div>
            )}
          </Card>
        );
      })()}
    </div>
  );
};

const LeaveOverview: FC = () => (
  <AccessGuard roles={["admin"]} fallback="redirect">
    <AdminLeaveOverviewContent />
  </AccessGuard>
);

export default LeaveOverview;
