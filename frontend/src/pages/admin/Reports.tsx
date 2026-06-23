import { FC, useMemo, useState, useCallback, useRef, useEffect } from "react";
import { Card, Button } from "@/components/UI";
import { AccessGuard } from "@/components/AccessGuard";
import { EmployeeDetailModal } from "@/components/EmployeeDetailModal";
import { useEmployeeStore } from "@/store/employeeStore";
import { useAttendanceStore } from "@/store/attendanceStore";
import { useLeaveStore, LEAVE_TYPE_INFO } from "@/store/leaveStore";
import { User } from "@/types";
import { DEPARTMENTS } from "@/constants/rbac";
import { ATTENDANCE_STATUS, DEFAULT_PAGE_SIZE, CHART_COLOR_ARRAY } from "@/constants/statusLabels";
import {
  BarChart3, Calendar, Download, FileText, TrendingUp, Users, Search, Clock,
  ChevronDown, Building2, X, Check, AlertTriangle, UserCheck, Percent, ArrowUpRight, ArrowDownRight,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from "recharts";

// ── Export Helpers ──
const exportCSV = (headers: string[], rows: string[][], filename: string) => {
  const csv = [headers.join(","), ...rows.map((r) => r.map((c) => `"${c}"`).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

const exportPDF = (title: string, content: string) => {
  const w = window.open("", "_blank");
  if (!w) return;
  w.document.write(`<html><head><title>${title}</title><style>body{font-family:system-ui;margin:40px;color:#1e293b}h1{font-size:20px;margin-bottom:8px}h2{font-size:16px;margin-top:24px}table{width:100%;border-collapse:collapse;margin-top:12px;font-size:13px}th,td{border:1px solid #e2e8f0;padding:8px 12px;text-align:left}th{background:#f8fafc;font-weight:600}tr:nth-child(even){background:#f8fafc}.text-right{text-align:right}.text-center{text-align:center}.print-btn{margin-bottom:20px;padding:8px 20px;background:#0d9488;color:#fff;border:none;border-radius:6px;cursor:pointer}@media print{.print-btn{display:none}}</style></head><body><button class="print-btn" onclick="window.print()">Print / Save as PDF</button><h1>${title}</h1>${content}</body></html>`);
  w.document.close();
};

// ── Custom Tooltip ──
const ChartTooltip: FC<{ active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }> = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-600 rounded-xl px-4 py-3 shadow-dropdown text-xs">
      {label && <p className="font-semibold text-gray-900 dark:text-white mb-1.5">{label}</p>}
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 py-0.5">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color }} />
          <span className="text-gray-600 dark:text-gray-400">{p.name}:</span>
          <span className="font-semibold text-gray-900 dark:text-white">{typeof p.value === "number" ? p.value.toFixed(1) : p.value}</span>
        </div>
      ))}
    </div>
  );
};

// ── Enhanced Department Dropdown ──
const DepartmentDropdown: FC<{
  value: string;
  onChange: (val: string) => void;
}> = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = useMemo(() => {
    if (!searchTerm) return DEPARTMENTS;
    return DEPARTMENTS.filter((d) => d.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [searchTerm]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-3 py-2 text-sm border rounded-lg bg-white dark:bg-dark-800 transition-all min-w-[200px] ${
          isOpen
            ? "border-primary-400 ring-2 ring-primary-500/20"
            : "border-gray-300 dark:border-dark-600 hover:border-gray-400"
        }`}
      >
        <Building2 className="h-4 w-4 text-gray-400 shrink-0" />
        <span className={`flex-1 text-left truncate ${value ? "text-gray-900 dark:text-white" : "text-gray-400"}`}>
          {value || "All Departments"}
        </span>
        {value ? (
          <X
            className="h-3.5 w-3.5 text-gray-400 hover:text-gray-600 shrink-0"
            onClick={(e) => { e.stopPropagation(); onChange(""); setIsOpen(false); }}
          />
        ) : (
          <ChevronDown className={`h-4 w-4 text-gray-400 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
        )}
      </button>

      {isOpen && (
        <div className="absolute z-50 mt-1 w-full bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-600 rounded-xl shadow-dropdown overflow-hidden">
          <div className="p-2 border-b border-gray-100 dark:border-dark-700">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
              <input
                autoFocus
                placeholder="Search department..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs border border-gray-200 dark:border-dark-600 rounded-lg bg-gray-50 dark:bg-dark-700 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-400"
              />
            </div>
          </div>
          <div className="max-h-52 overflow-y-auto py-1">
            <button
              onClick={() => { onChange(""); setIsOpen(false); setSearchTerm(""); }}
              className={`w-full flex items-center gap-2 px-3 py-2 text-xs hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors ${
                !value ? "text-primary-600 font-semibold bg-primary-50/50 dark:bg-primary-900/10" : "text-gray-700 dark:text-gray-300"
              }`}
            >
              {!value && <Check className="h-3 w-3" />}
              <span className={!value ? "" : "ml-5"}>All Departments</span>
            </button>
            {filtered.map((dept) => (
              <button
                key={dept}
                onClick={() => { onChange(dept); setIsOpen(false); setSearchTerm(""); }}
                className={`w-full flex items-center gap-2 px-3 py-2 text-xs hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors ${
                  value === dept ? "text-primary-600 font-semibold bg-primary-50/50 dark:bg-primary-900/10" : "text-gray-700 dark:text-gray-300"
                }`}
              >
                {value === dept && <Check className="h-3 w-3" />}
                <span className={value === dept ? "" : "ml-5"}>{dept}</span>
              </button>
            ))}
            {filtered.length === 0 && (
              <p className="text-xs text-gray-400 text-center py-3">No departments found</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const AdminReportsContent: FC = () => {
  const employees = useEmployeeStore((s) => s.employees);
  const attStore = useAttendanceStore();
  const leaveStore = useLeaveStore();
  const [reportView, setReportView] = useState<"attendance" | "leave">("attendance");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [deptFilter, setDeptFilter] = useState("");
  const [employeeSearch, setEmployeeSearch] = useState("");

  const [tablePage, setTablePage] = useState(1);

  // Employee detail modal state
  const [selectedEmployee, setSelectedEmployee] = useState<User | null>(null);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);

  const tablePageSize = DEFAULT_PAGE_SIZE;

  const nonAdminEmployees = useMemo(() =>
    employees.filter((e) => e.role !== "admin" && (!deptFilter || e.department === deptFilter)),
    [employees, deptFilter]
  );

  // Attendance report per employee
  const attendanceReport = useMemo(() => {
    return nonAdminEmployees.map((e) => {
      const monthSummaries = attStore.getMonthSummaries(e.employeeId);
      const totalHours = monthSummaries.reduce((s, d) => s + d.totalHours, 0);
      const workDays = monthSummaries.filter((d) => d.entries.length > 0).length;
      const wfhDays = monthSummaries.filter((d) => d.isWfh).length;
      const avgHours = workDays > 0 ? totalHours / workDays : 0;
      return { name: e.name, employeeId: e.employeeId, department: e.department, totalHours, workDays, wfhDays, avgHours };
    });
  }, [nonAdminEmployees, attStore]);

  const filteredAttendanceReport = useMemo(() => {
    if (!employeeSearch) return attendanceReport;
    const term = employeeSearch.toLowerCase();
    return attendanceReport.filter((r) => r.name.toLowerCase().includes(term) || r.employeeId.toLowerCase().includes(term));
  }, [attendanceReport, employeeSearch]);

  const totalTablePages = Math.max(1, Math.ceil(filteredAttendanceReport.length / tablePageSize));
  const tableData = useMemo(() => {
    const start = (tablePage - 1) * tablePageSize;
    return filteredAttendanceReport.slice(start, start + tablePageSize);
  }, [filteredAttendanceReport, tablePage, tablePageSize]);

  // Summary stats
  const attendanceSummaryStats = useMemo(() => {
    const total = filteredAttendanceReport.length;
    const totalHours = filteredAttendanceReport.reduce((s, r) => s + r.totalHours, 0);
    const totalWorkDays = filteredAttendanceReport.reduce((s, r) => s + r.workDays, 0);
    const totalWfh = filteredAttendanceReport.reduce((s, r) => s + r.wfhDays, 0);
    const avgHoursAll = total > 0 ? filteredAttendanceReport.reduce((s, r) => s + r.avgHours, 0) / total : 0;
    return { total, totalHours, totalWorkDays, totalWfh, avgHoursAll };
  }, [filteredAttendanceReport]);

  // Department-wise attendance
  const deptAttendance = useMemo(() => {
    const map = new Map<string, { present: number; wfh: number; absent: number }>();
    nonAdminEmployees.forEach((e) => {
      const summaries = attStore.getMonthSummaries(e.employeeId);
      const dept = e.department;
      if (!map.has(dept)) map.set(dept, { present: 0, wfh: 0, absent: 0 });
      const d = map.get(dept)!;
      summaries.forEach((s) => {
        if (s.isWfh) d.wfh++;
        else if (s.entries.length > 0) d.present++;
        else d.absent++;
      });
    });
    return Array.from(map.entries()).map(([name, val]) => ({ name, ...val }));
  }, [nonAdminEmployees, attStore]);

  // Leave reports
  const allLeaves = leaveStore.getAllLeaves();
  const filteredLeaves = useMemo(() => {
    let leaves = allLeaves;
    if (deptFilter) {
      const deptEmpIds = new Set(nonAdminEmployees.map((e) => e.employeeId));
      leaves = leaves.filter((l) => deptEmpIds.has(l.employeeId));
    }
    if (dateFrom) leaves = leaves.filter((l) => l.startDate >= dateFrom);
    if (dateTo) leaves = leaves.filter((l) => l.endDate <= dateTo);
    return leaves;
  }, [allLeaves, dateFrom, dateTo, deptFilter, nonAdminEmployees]);

  const leaveByType = useMemo(() => {
    const map = new Map<string, number>();
    filteredLeaves.filter((l) => l.status === "approved").forEach((l) => {
      const label = LEAVE_TYPE_INFO[l.type]?.label || l.type;
      map.set(label, (map.get(label) || 0) + l.days);
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [filteredLeaves]);

  // Leave summary stats
  const leaveSummaryStats = useMemo(() => {
    const total = filteredLeaves.length;
    const approved = filteredLeaves.filter((l) => l.status === "approved").length;
    const pending = filteredLeaves.filter((l) => l.status === "pending").length;
    const totalDays = filteredLeaves.filter((l) => l.status === "approved").reduce((s, l) => s + l.days, 0);
    return { total, approved, pending, totalDays };
  }, [filteredLeaves]);

  // ── Exports ──
  const handleAttendanceCSV = useCallback(() => {
    const headers = ["Employee", "ID", "Department", "Work Days", "WFH Days", "Total Hours", "Avg Hours/Day"];
    const rows = attendanceReport.map((r) => [r.name, r.employeeId, r.department, String(r.workDays), String(r.wfhDays), r.totalHours.toFixed(1), r.avgHours.toFixed(1)]);
    exportCSV(headers, rows, "admin-attendance-report.csv");
  }, [attendanceReport]);

  const handleAttendancePDF = useCallback(() => {
    const rows = attendanceReport.map((r) =>
      `<tr><td>${r.name}</td><td>${r.department}</td><td class="text-center">${r.workDays}</td><td class="text-center">${r.wfhDays}</td><td class="text-right">${r.totalHours.toFixed(1)}h</td><td class="text-center">${r.avgHours.toFixed(1)}h</td></tr>`
    ).join("");
    exportPDF("Admin Attendance Report", `<table><thead><tr><th>Employee</th><th>Department</th><th class="text-center">Work Days</th><th class="text-center">WFH</th><th class="text-right">Total Hours</th><th class="text-center">Avg/Day</th></tr></thead><tbody>${rows}</tbody></table>`);
  }, [attendanceReport]);

  const handleLeaveCSV = useCallback(() => {
    const headers = ["Employee", "Type", "Start", "End", "Days", "Status", "Reason"];
    const rows = filteredLeaves.map((l) => [l.employeeName, LEAVE_TYPE_INFO[l.type]?.label || l.type, l.startDate, l.endDate, String(l.days), l.status, l.reason]);
    exportCSV(headers, rows, "admin-leave-report.csv");
  }, [filteredLeaves]);

  const handleLeavePDF = useCallback(() => {
    const rows = filteredLeaves.map((l) =>
      `<tr><td>${l.employeeName}</td><td>${LEAVE_TYPE_INFO[l.type]?.label || l.type}</td><td>${l.startDate}</td><td>${l.endDate}</td><td class="text-center">${l.days}</td><td>${l.status}</td></tr>`
    ).join("");
    exportPDF("Admin Leave Report", `<table><thead><tr><th>Employee</th><th>Type</th><th>Start</th><th>End</th><th class="text-center">Days</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table>`);
  }, [filteredLeaves]);

  const handleDeptChange = useCallback((val: string) => { setDeptFilter(val); setTablePage(1); }, []);
  const handleSearchChange = useCallback((val: string) => { setEmployeeSearch(val); setTablePage(1); }, []);

  // Open employee detail modal
  const handleEmployeeClick = useCallback((employeeId: string) => {
    const emp = employees.find((e) => e.employeeId === employeeId);
    if (emp) {
      setSelectedEmployee(emp);
      setShowEmployeeModal(true);
    }
  }, [employees]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Reports</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Organization-wide attendance and leave analytics</p>
        </div>
      </div>

      {/* Toggle + Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex gap-1 bg-gray-100 dark:bg-dark-800 rounded-lg p-0.5">
          {(["attendance", "leave"] as const).map((v) => (
            <button key={v} onClick={() => setReportView(v)}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${reportView === v ? "bg-white dark:bg-dark-700 text-primary-600 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
              {v === "attendance" ? "Attendance Report" : "Leave Report"}
            </button>
          ))}
        </div>

        <DepartmentDropdown value={deptFilter} onChange={handleDeptChange} />

        <div className="flex items-center gap-2 ml-auto">
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}
            className="px-3 py-2 text-sm border border-gray-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500/30" />
          <span className="text-gray-400 text-sm">to</span>
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)}
            className="px-3 py-2 text-sm border border-gray-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500/30" />
        </div>
      </div>

      {reportView === "attendance" ? (
        <>
          {/* Summary Stats */}
          <div className="grid grid-cols-3 lg:grid-cols-6 gap-3">
            <Card className="p-3.5 text-center">
              <p className="text-[10px] text-gray-500 uppercase tracking-wider font-medium">Employees</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white mt-0.5">{attendanceSummaryStats.total}</p>
            </Card>
            <Card className="p-3.5 text-center">
              <p className="text-[10px] text-teal-600 uppercase tracking-wider font-medium">Total Hours</p>
              <p className="text-xl font-bold text-teal-600 mt-0.5">{attendanceSummaryStats.totalHours.toFixed(0)}h</p>
            </Card>
            <Card className="p-3.5 text-center">
              <p className="text-[10px] text-primary-600 uppercase tracking-wider font-medium">Work Days</p>
              <p className="text-xl font-bold text-primary-600 mt-0.5">{attendanceSummaryStats.totalWorkDays}</p>
            </Card>
            <Card className="p-3.5 text-center">
              <p className="text-[10px] text-sky-600 uppercase tracking-wider font-medium">WFH Days</p>
              <p className="text-xl font-bold text-sky-600 mt-0.5">{attendanceSummaryStats.totalWfh}</p>
            </Card>
            <Card className="p-3.5 text-center">
              <p className="text-[10px] text-indigo-600 uppercase tracking-wider font-medium">Avg Hours</p>
              <p className="text-xl font-bold text-indigo-600 mt-0.5">{attendanceSummaryStats.avgHoursAll.toFixed(1)}h</p>
            </Card>
          </div>

          {/* Export + Search + View Toggle */}
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="secondary" size="sm" onClick={handleAttendanceCSV}><Download className="h-4 w-4 mr-1" /> Export CSV</Button>
            <Button variant="secondary" size="sm" onClick={handleAttendancePDF}><FileText className="h-4 w-4 mr-1" /> Export PDF</Button>
            <div className="relative ml-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                placeholder="Search employee..."
                value={employeeSearch}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="pl-10 pr-4 py-2 text-sm border border-gray-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500/30 w-60"
              />
            </div>
          </div>

          {/* Attendance Rate Trend + Quick Stats Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Attendance Rate Trend - Area Chart */}
            <Card className="p-6 lg:col-span-2 relative overflow-hidden">
              <div className="absolute -top-16 -right-16 w-40 h-40 bg-gradient-to-br from-primary-100/40 to-teal-100/40 dark:from-primary-900/10 dark:to-teal-900/10 rounded-full blur-3xl" />

              <div className="relative">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-gradient-to-br from-primary-500 to-teal-500">
                      <TrendingUp className="h-3.5 w-3.5 text-white" />
                    </div>
                    Attendance Rate Trend
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1 ${
                      attendanceSummaryStats.avgHoursAll >= 8
                        ? "bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400"
                        : "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                    }`}>
                      {attendanceSummaryStats.avgHoursAll >= 8 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                      {attendanceSummaryStats.avgHoursAll.toFixed(1)}h avg
                    </span>
                  </div>
                </div>
                <p className="text-[11px] text-gray-400 mb-4 ml-9">Weekly attendance performance this month</p>

                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={deptAttendance} barCategoryGap="20%">
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                      <Tooltip content={<ChartTooltip />} />
                      <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 10 }} />
                      <Bar dataKey="present" name="Office" stackId="a" fill={ATTENDANCE_STATUS.present_office.chartColor} radius={[0, 0, 0, 0]} maxBarSize={35} />
                      <Bar dataKey="wfh" name="WFH" stackId="a" fill={ATTENDANCE_STATUS.present_wfh.chartColor} radius={[4, 4, 0, 0]} maxBarSize={35} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </Card>

            {/* Quick Performance Stats */}
            <Card className="p-6 relative overflow-hidden">
              <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-gradient-to-br from-indigo-100/40 to-purple-100/40 dark:from-indigo-900/10 dark:to-purple-900/10 rounded-full blur-2xl" />

              <div className="relative">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500">
                    <Percent className="h-3.5 w-3.5 text-white" />
                  </div>
                  Performance Metrics
                </h3>

                <div className="space-y-4">
                  {/* Attendance Rate */}
                  <div className="p-3 rounded-xl bg-gradient-to-r from-teal-50 to-emerald-50 dark:from-teal-900/20 dark:to-emerald-900/20 border border-teal-100 dark:border-teal-800/30">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-teal-700 dark:text-teal-300">Attendance Rate</span>
                      <UserCheck className="h-4 w-4 text-teal-500" />
                    </div>
                    <div className="flex items-end gap-2">
                      <span className="text-2xl font-bold text-teal-700 dark:text-teal-300">
                        {attendanceSummaryStats.total > 0 ? Math.round((attendanceSummaryStats.totalWorkDays / (attendanceSummaryStats.total * 22)) * 100) : 0}%
                      </span>
                      <span className="text-[10px] text-teal-600 dark:text-teal-400 mb-1">of expected</span>
                    </div>
                  </div>

                  {/* Avg Hours */}
                  <div className="p-3 rounded-xl bg-gradient-to-r from-primary-50 to-indigo-50 dark:from-primary-900/20 dark:to-indigo-900/20 border border-primary-100 dark:border-primary-800/30">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-primary-700 dark:text-primary-300">Avg Daily Hours</span>
                      <Clock className="h-4 w-4 text-primary-500" />
                    </div>
                    <div className="flex items-end gap-2">
                      <span className="text-2xl font-bold text-primary-700 dark:text-primary-300">{attendanceSummaryStats.avgHoursAll.toFixed(1)}h</span>
                      <span className={`text-[10px] mb-1 ${attendanceSummaryStats.avgHoursAll >= 8 ? "text-teal-600" : "text-amber-600"}`}>
                        {attendanceSummaryStats.avgHoursAll >= 8 ? "On target" : "Below target"}
                      </span>
                    </div>
                  </div>

                  {/* WFH Ratio */}
                  <div className="p-3 rounded-xl bg-gradient-to-r from-sky-50 to-cyan-50 dark:from-sky-900/20 dark:to-cyan-900/20 border border-sky-100 dark:border-sky-800/30">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-sky-700 dark:text-sky-300">WFH Ratio</span>
                      <AlertTriangle className="h-4 w-4 text-sky-500" />
                    </div>
                    <div className="flex items-end gap-2">
                      <span className="text-2xl font-bold text-sky-700 dark:text-sky-300">
                        {attendanceSummaryStats.totalWorkDays > 0 ? Math.round((attendanceSummaryStats.totalWfh / attendanceSummaryStats.totalWorkDays) * 100) : 0}%
                      </span>
                      <span className="text-[10px] text-sky-600 dark:text-sky-400 mb-1">remote work</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>

         

          {/* Department-wise Attendance */}
          <Card className="p-6">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Users className="h-4 w-4 text-primary-500" /> Department-wise Attendance (Month)
            </h3>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deptAttendance} barCategoryGap="20%">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#94a3b8" }} />
                  <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} />
                  <Tooltip content={<ChartTooltip />} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="present" name="Present" stackId="a" fill={ATTENDANCE_STATUS.present_office.chartColor} maxBarSize={35} />
                  <Bar dataKey="wfh" name="WFH" stackId="a" fill={ATTENDANCE_STATUS.present_wfh.chartColor} maxBarSize={35} />
                  <Bar dataKey="absent" name="Not Marked" stackId="a" fill={ATTENDANCE_STATUS.absent.chartColor} radius={[4, 4, 0, 0]} maxBarSize={35} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </>
      ) : (
        <>
          {/* Leave Summary Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <Card className="p-3.5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-gray-100 dark:bg-dark-700 flex items-center justify-center">
                  <BarChart3 className="h-4 w-4 text-gray-500" />
                </div>
                <div>
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider font-medium">Total Requests</p>
                  <p className="text-xl font-bold text-gray-900 dark:text-white">{leaveSummaryStats.total}</p>
                </div>
              </div>
            </Card>
            <Card className="p-3.5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-teal-50 dark:bg-teal-900/30 flex items-center justify-center">
                  <Calendar className="h-4 w-4 text-teal-600" />
                </div>
                <div>
                  <p className="text-[10px] text-teal-600 uppercase tracking-wider font-medium">Approved</p>
                  <p className="text-xl font-bold text-teal-600">{leaveSummaryStats.approved}</p>
                </div>
              </div>
            </Card>
            <Card className="p-3.5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center">
                  <Clock className="h-4 w-4 text-amber-600" />
                </div>
                <div>
                  <p className="text-[10px] text-amber-600 uppercase tracking-wider font-medium">Pending</p>
                  <p className="text-xl font-bold text-amber-600">{leaveSummaryStats.pending}</p>
                </div>
              </div>
            </Card>
            <Card className="p-3.5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center">
                  <TrendingUp className="h-4 w-4 text-indigo-600" />
                </div>
                <div>
                  <p className="text-[10px] text-indigo-600 uppercase tracking-wider font-medium">Total Days</p>
                  <p className="text-xl font-bold text-indigo-600">{leaveSummaryStats.totalDays}</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Export buttons */}
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={handleLeaveCSV}><Download className="h-4 w-4 mr-1" /> Export CSV</Button>
            <Button variant="secondary" size="sm" onClick={handleLeavePDF}><FileText className="h-4 w-4 mr-1" /> Export PDF</Button>
          </div>

          {/* Leave Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary-500" /> Leave Distribution (Approved)
              </h3>
              <div className="h-56">
                {leaveByType.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={leaveByType} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                        {leaveByType.map((_, i) => <Cell key={i} fill={CHART_COLOR_ARRAY[i % CHART_COLOR_ARRAY.length]} />)}
                      </Pie>
                      <Tooltip content={<ChartTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-sm text-gray-500">No approved leaves</div>
                )}
              </div>
              <div className="flex flex-wrap justify-center gap-3 mt-2">
                {leaveByType.map((d, i) => (
                  <span key={d.name} className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-400">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: CHART_COLOR_ARRAY[i % CHART_COLOR_ARRAY.length] }} />
                    {d.name}: {d.value}d
                  </span>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary-500" /> Most Used Leave Types
              </h3>
              <div className="h-56">
                {leaveByType.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={leaveByType} layout="vertical" barCategoryGap="20%">
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                      <XAxis type="number" tick={{ fontSize: 11, fill: "#94a3b8" }} unit="d" />
                      <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: "#94a3b8" }} width={110} />
                      <Tooltip content={<ChartTooltip />} />
                      <Bar dataKey="value" name="Days" radius={[0, 6, 6, 0]} maxBarSize={20}>
                        {leaveByType.map((_, i) => <Cell key={i} fill={CHART_COLOR_ARRAY[i % CHART_COLOR_ARRAY.length]} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-sm text-gray-500">No data</div>
                )}
              </div>
            </Card>
          </div>
        </>
      )}

      {/* Employee Detail Modal */}
      <EmployeeDetailModal
        isOpen={showEmployeeModal}
        onClose={() => { setShowEmployeeModal(false); setSelectedEmployee(null); }}
        employee={selectedEmployee}
      />
    </div>
  );
};

const AdminReports: FC = () => (
  <AccessGuard roles={["admin"]} fallback="redirect">
    <AdminReportsContent />
  </AccessGuard>
);

export default AdminReports;
