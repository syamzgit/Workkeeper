import { FC, useMemo, useState, useCallback } from "react";
import { Card, Badge, Pagination } from "@/components/UI";
import { AccessGuard } from "@/components/AccessGuard";
import { EmployeeDetailModal } from "@/components/EmployeeDetailModal";
import { useEmployeeStore } from "@/store/employeeStore";
import { User } from "@/types";
import { useAttendanceStore, today } from "@/store/attendanceStore";
import { useLeaveStore, LEAVE_TYPE_INFO } from "@/store/leaveStore";
import { ATTENDANCE_STATUS, DEFAULT_PAGE_SIZE, CHART_COLOR_ARRAY } from "@/constants/statusLabels";
import {
  Users, UserCheck, Home, Calendar, BarChart2, FileText,
  Building2, ChevronRight, UserX, LogIn, Activity,
  TrendingUp, Zap, Target, Eye,
} from "lucide-react";
import {
  PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, BarChart, Bar,
} from "recharts";
import { Link } from "react-router-dom";

/* ── Enhanced Tooltip ── */
const ChartTooltip: FC<{
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}> = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-600 rounded-xl px-4 py-3 shadow-lg backdrop-blur-sm text-xs animate-in fade-in duration-200">
      {label && <p className="font-bold text-gray-900 dark:text-white mb-2 pb-1.5 border-b border-gray-100 dark:border-dark-700">{label}</p>}
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2.5 py-1 hover:bg-gray-50 dark:hover:bg-dark-700 rounded px-1 -mx-1 transition-colors">
          <span className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: p.color }} />
          <span className="text-gray-600 dark:text-gray-400 flex-1">{p.name}</span>
          <span className="font-bold text-gray-900 dark:text-white tabular-nums">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

/* ════════════════════════════════════════════════════════════ */
const AdminDashboardContent: FC = () => {
  const employees = useEmployeeStore((s) => s.employees);
  const attStore = useAttendanceStore();
  const leaveStore = useLeaveStore();
  const todayStr = today();
  const [leavePage, setLeavePage] = useState(1);

  // Employee detail modal state
  const [selectedEmployee, setSelectedEmployee] = useState<User | null>(null);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);

  // Open employee detail modal
  const handleEmployeeClick = useCallback((employeeId: string) => {
    const emp = employees.find((e) => e.employeeId === employeeId);
    if (emp) {
      setSelectedEmployee(emp);
      setShowEmployeeModal(true);
    }
  }, [employees]);

  // ── Core data ──
  const employeeSummaries = useMemo(() =>
    employees.filter((e) => e.role !== "admin").map((e) => ({
      employee: e,
      summary: attStore.getDailySummary(e.employeeId, todayStr),
    })),
  [employees, attStore, todayStr]);

  const allLeaves = leaveStore.getAllLeaves();

  const todaysLeaves = useMemo(() =>
    allLeaves.filter((l) => l.status === "approved" && l.startDate <= todayStr && l.endDate >= todayStr),
  [allLeaves, todayStr]);

  const counts = useMemo(() => {
    const c = { present: 0, wfh: 0, absent: 0, onLeave: todaysLeaves.length, total: employeeSummaries.length };
    employeeSummaries.forEach(({ summary }) => {
      if (summary.isWfh) c.wfh++;
      else if (summary.entries.length > 0) c.present++;
      else c.absent++;
    });
    c.absent = Math.max(0, c.absent - c.onLeave);
    return c;
  }, [employeeSummaries, todaysLeaves]);

  const attendanceRate = useMemo(() =>
    counts.total === 0 ? 0 : Math.round(((counts.present + counts.wfh) / counts.total) * 100),
  [counts]);

  // ── Donut ──
  const pieData = useMemo(() => [
    { name: "In Office", value: counts.present, color: ATTENDANCE_STATUS.present_office.chartColor },
    { name: "WFH", value: counts.wfh, color: ATTENDANCE_STATUS.present_wfh.chartColor },
    { name: "On Leave", value: counts.onLeave, color: ATTENDANCE_STATUS.leave.chartColor },
    { name: "Not Marked", value: counts.absent, color: ATTENDANCE_STATUS.absent.chartColor },
  ].filter((d) => d.value > 0), [counts]);

  // ── Department data (for horizontal bars — NOT a bar chart) ──
  const deptData = useMemo(() => {
    const map = new Map<string, { present: number; absent: number; wfh: number; leave: number }>();
    employeeSummaries.forEach(({ employee, summary }) => {
      const dept = employee.department;
      if (!map.has(dept)) map.set(dept, { present: 0, absent: 0, wfh: 0, leave: 0 });
      const d = map.get(dept)!;
      if (summary.isWfh) d.wfh++;
      else if (summary.entries.length > 0) d.present++;
      else d.absent++;
    });
    todaysLeaves.forEach((l) => {
      const emp = employees.find((e) => e.employeeId === l.employeeId);
      if (emp && map.has(emp.department)) map.get(emp.department)!.leave++;
    });
    return Array.from(map.entries()).map(([name, val]) => {
      const total = val.present + val.wfh + val.absent + val.leave;
      return { name, ...val, total, pct: total > 0 ? Math.round(((val.present + val.wfh) / total) * 100) : 0 };
    }).sort((a, b) => b.pct - a.pct);
  }, [employeeSummaries, todaysLeaves, employees]);

  // ── Monthly trend ──
  const monthlyData = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const weeks: { week: string; present: number; wfh: number; absent: number; leave: number }[] = [];
    for (let w = 0; w < 4; w++) {
      const weekStart = new Date(year, month, w * 7 + 1);
      const weekEnd = new Date(year, month, Math.min((w + 1) * 7, new Date(year, month + 1, 0).getDate()));
      let present = 0, wfh = 0, absent = 0, leave = 0;
      employees.filter((e) => e.role !== "admin").forEach((e) => {
        for (let d = new Date(weekStart); d <= weekEnd; d.setDate(d.getDate() + 1)) {
          if (d.getDay() === 0 || d.getDay() === 6) continue;
          const dateStr = d.toISOString().split("T")[0];
          const s = attStore.getDailySummary(e.employeeId, dateStr);
          const onL = allLeaves.some((l) => l.status === "approved" && l.startDate <= dateStr && l.endDate >= dateStr && l.employeeId === e.employeeId);
          if (onL) leave++; else if (s.isWfh) wfh++; else if (s.entries.length > 0) present++; else absent++;
        }
      });
      weeks.push({ week: `Week ${w + 1}`, present, wfh, absent, leave });
    }
    return weeks;
  }, [employees, attStore, allLeaves]);

  // ── Recent check-ins ──
  const recentCheckIns = useMemo(() =>
    employeeSummaries
      .filter(({ summary }) => summary.entries.length > 0 && summary.firstIn)
      .sort((a, b) => (b.summary.firstIn || "").localeCompare(a.summary.firstIn || ""))
      .slice(0, 5),
  [employeeSummaries]);

  // ── Who's out ──
  const whosOut = useMemo(() => {
    const leaveEmpIds = new Set(todaysLeaves.map((l) => l.employeeId));
    const onLeave = todaysLeaves.slice(0, 4).map((l) => {
      const emp = employees.find((e) => e.employeeId === l.employeeId);
      return { id: l.id, employeeId: l.employeeId, name: l.employeeName, dept: emp?.department || "", type: "leave" as const, detail: LEAVE_TYPE_INFO[l.type]?.label || l.type };
    });
    const absent = employeeSummaries
      .filter(({ summary, employee }) => !summary.isWfh && summary.entries.length === 0 && !leaveEmpIds.has(employee.employeeId))
      .slice(0, 4)
      .map(({ employee }) => ({ id: employee.id, employeeId: employee.employeeId, name: employee.name, dept: employee.department, type: "absent" as const, detail: employee.designation }));
    return [...onLeave, ...absent].slice(0, 6);
  }, [todaysLeaves, employeeSummaries, employees]);

  // ── Leave pagination ──
  const pendingLeaveCount = useMemo(() => allLeaves.filter((l) => l.status === "pending").length, [allLeaves]);
  const recentLeaves = useMemo(() => allLeaves.slice(), [allLeaves]);
  const leavePageSize = DEFAULT_PAGE_SIZE;
  const totalLeavePages = Math.max(1, Math.ceil(recentLeaves.length / leavePageSize));
  const pagedLeaves = useMemo(() => {
    const start = (leavePage - 1) * leavePageSize;
    return recentLeaves.slice(start, start + leavePageSize);
  }, [recentLeaves, leavePage, leavePageSize]);

  const todayDate = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  const greeting = new Date().getHours() < 12 ? "Good morning" : new Date().getHours() < 17 ? "Good afternoon" : "Good evening";

  /* ═══ RENDER ═══ */
  return (
    <div className="space-y-6">

      {/* ── Header ── */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{greeting}, Admin</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{todayDate}</p>
        </div>
        {pendingLeaveCount > 0 && (
          <Link to="/admin/leave-approvals" className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 text-xs font-semibold hover:bg-amber-100 dark:hover:bg-amber-900/30 transition-colors">
            <FileText className="h-3.5 w-3.5" />
            {pendingLeaveCount} Pending Leave Request{pendingLeaveCount > 1 ? "s" : ""}
          </Link>
        )}
      </div>

      {/* ── Today's Attendance Overview ── */}
      <Card className="p-0 overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-600 via-primary-600 to-teal-600 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">Today's Attendance</h2>
              <p className="text-white/70 text-sm">{todayDate}</p>
            </div>
            <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2">
              <div className="text-right">
                <p className="text-2xl font-bold text-white">{attendanceRate}%</p>
                <p className="text-[10px] text-white/70 uppercase tracking-wider">Attendance Rate</p>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4">
          <div className="grid grid-cols-5 gap-3">
            <Link to="/admin/employee-management" className="group">
              <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-50 to-indigo-100/50 dark:from-indigo-900/20 dark:to-indigo-900/10 border border-indigo-100 dark:border-indigo-800/30 hover:shadow-md hover:-translate-y-0.5 transition-all">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                    <Users className="h-5 w-5 text-white" />
                  </div>
                  <ChevronRight className="h-4 w-4 text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <p className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">{counts.total}</p>
                <p className="text-xs text-indigo-600/70 dark:text-indigo-400/70 font-medium mt-1">Total Employees</p>
              </div>
            </Link>

            <Link to="/admin/attendance-management" className="group">
              <div className="p-4 rounded-xl bg-gradient-to-br from-teal-50 to-teal-100/50 dark:from-teal-900/20 dark:to-teal-900/10 border border-teal-100 dark:border-teal-800/30 hover:shadow-md hover:-translate-y-0.5 transition-all">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-10 h-10 rounded-xl bg-teal-500 flex items-center justify-center shadow-lg shadow-teal-500/30">
                    <UserCheck className="h-5 w-5 text-white" />
                  </div>
                  <ChevronRight className="h-4 w-4 text-teal-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <p className="text-3xl font-extrabold text-teal-600 dark:text-teal-400">{counts.present}</p>
                <p className="text-xs text-teal-600/70 dark:text-teal-400/70 font-medium mt-1">In Office</p>
              </div>
            </Link>

            <Link to="/admin/attendance-management" className="group">
              <div className="p-4 rounded-xl bg-gradient-to-br from-sky-50 to-sky-100/50 dark:from-sky-900/20 dark:to-sky-900/10 border border-sky-100 dark:border-sky-800/30 hover:shadow-md hover:-translate-y-0.5 transition-all">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-10 h-10 rounded-xl bg-sky-500 flex items-center justify-center shadow-lg shadow-sky-500/30">
                    <Home className="h-5 w-5 text-white" />
                  </div>
                  <ChevronRight className="h-4 w-4 text-sky-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <p className="text-3xl font-extrabold text-sky-600 dark:text-sky-400">{counts.wfh}</p>
                <p className="text-xs text-sky-600/70 dark:text-sky-400/70 font-medium mt-1">Work From Home</p>
              </div>
            </Link>

            <Link to="/admin/leave-approvals" className="group">
              <div className="p-4 rounded-xl bg-gradient-to-br from-amber-50 to-amber-100/50 dark:from-amber-900/20 dark:to-amber-900/10 border border-amber-100 dark:border-amber-800/30 hover:shadow-md hover:-translate-y-0.5 transition-all">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center shadow-lg shadow-amber-500/30">
                    <Calendar className="h-5 w-5 text-white" />
                  </div>
                  <ChevronRight className="h-4 w-4 text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <p className="text-3xl font-extrabold text-amber-600 dark:text-amber-400">{counts.onLeave}</p>
                <p className="text-xs text-amber-600/70 dark:text-amber-400/70 font-medium mt-1">On Leave</p>
              </div>
            </Link>

            <Link to="/admin/attendance-management" className="group">
              <div className="p-4 rounded-xl bg-gradient-to-br from-rose-50 to-rose-100/50 dark:from-rose-900/20 dark:to-rose-900/10 border border-rose-100 dark:border-rose-800/30 hover:shadow-md hover:-translate-y-0.5 transition-all">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-10 h-10 rounded-xl bg-rose-500 flex items-center justify-center shadow-lg shadow-rose-500/30">
                    <UserX className="h-5 w-5 text-white" />
                  </div>
                  <ChevronRight className="h-4 w-4 text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <p className="text-3xl font-extrabold text-rose-600 dark:text-rose-400">{counts.absent}</p>
                <p className="text-xs text-rose-600/70 dark:text-rose-400/70 font-medium mt-1">Not Marked</p>
              </div>
            </Link>
          </div>
        </div>
      </Card>

      {/* ── Row 1 : Attendance Donut + Department Bars + Live Feed ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Attendance Donut — Enhanced Interactive */}
        <Card className="p-5 lg:col-span-3 relative overflow-hidden">
          {/* Decorative background */}
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br from-primary-100/50 to-teal-100/50 dark:from-primary-900/20 dark:to-teal-900/20 rounded-full blur-2xl" />

          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-gradient-to-br from-primary-500 to-teal-500">
                  <Activity className="h-3.5 w-3.5 text-white" />
                </div>
                Attendance
              </h3>
              <div className={`flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full ${
                attendanceRate >= 80 ? "bg-gradient-to-r from-teal-500 to-emerald-500 text-white"
                : attendanceRate >= 60 ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white"
                : "bg-gradient-to-r from-rose-500 to-red-500 text-white"
              }`}>
                <TrendingUp className="h-3 w-3" />
                {attendanceRate}%
              </div>
            </div>
            <div className="flex justify-center my-3">
              <div className="w-44 h-44 relative">
                {pieData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <defs>
                        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
                          <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.15"/>
                        </filter>
                      </defs>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={52}
                        outerRadius={72}
                        paddingAngle={4}
                        dataKey="value"
                        strokeWidth={0}
                        animationBegin={0}
                        animationDuration={800}
                        style={{ filter: "url(#shadow)" }}
                      >
                        {pieData.map((entry, i) => (
                          <Cell
                            key={i}
                            fill={entry.color}
                            stroke="none"
                            className="transition-all duration-300 hover:opacity-80 cursor-pointer"
                          />
                        ))}
                      </Pie>
                      <Tooltip content={<ChartTooltip />} />
                      <text x="50%" y="44%" textAnchor="middle" dominantBaseline="middle" className="fill-gray-900 dark:fill-white" fontSize={28} fontWeight={800}>
                        {counts.present + counts.wfh}
                      </text>
                      <text x="50%" y="58%" textAnchor="middle" dominantBaseline="middle" className="fill-gray-400" fontSize={10} fontWeight={500}>
                        active today
                      </text>
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-xs text-gray-400">No data</div>
                )}
              </div>
            </div>
            {/* Enhanced legend */}
            <div className="grid grid-cols-2 gap-2 mt-2">
              {pieData.map((d) => (
                <div key={d.name} className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors cursor-pointer group">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0 ring-2 ring-offset-1 ring-offset-white dark:ring-offset-dark-800 group-hover:scale-110 transition-transform" style={{ backgroundColor: d.color }} />
                  <span className="text-[10px] text-gray-600 dark:text-gray-400 truncate flex-1">{d.name}</span>
                  <span className="text-[11px] font-bold text-gray-800 dark:text-gray-200">{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Department Performance — Clean Table View */}
        <Card className="p-5 lg:col-span-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500">
                <Building2 className="h-3.5 w-3.5 text-white" />
              </div>
              Department Performance
            </h3>
            <Link to="/admin/reports" className="text-[10px] font-semibold text-primary-600 hover:text-primary-700 flex items-center gap-1 px-2 py-1 rounded-md hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors">
              View Report <ChevronRight className="h-3 w-3" />
            </Link>
          </div>

          {deptData.length > 0 ? (
            <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-dark-700">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-gray-50 dark:bg-dark-700/50">
                    <th className="text-left py-2.5 px-3 font-semibold text-gray-600 dark:text-gray-400">Department</th>
                    <th className="text-center py-2.5 px-2 font-semibold text-teal-600">Office</th>
                    <th className="text-center py-2.5 px-2 font-semibold text-sky-600">WFH</th>
                    <th className="text-center py-2.5 px-2 font-semibold text-amber-600">Leave</th>
                    <th className="text-center py-2.5 px-2 font-semibold text-rose-600">Not Marked</th>
                    <th className="text-center py-2.5 px-3 font-semibold text-gray-600 dark:text-gray-400">Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-dark-700">
                  {deptData.map((dept, i) => (
                    <tr key={dept.name} className="hover:bg-gray-50 dark:hover:bg-dark-700/30 transition-colors">
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-lg flex items-center justify-center text-[9px] font-bold text-white" style={{ backgroundColor: CHART_COLOR_ARRAY[i % CHART_COLOR_ARRAY.length] }}>
                            {dept.name.slice(0, 2).toUpperCase()}
                          </div>
                          <span className="font-medium text-gray-800 dark:text-gray-200">{dept.name}</span>
                        </div>
                      </td>
                      <td className="text-center py-2.5 px-2">
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-teal-50 dark:bg-teal-900/30 text-teal-600 font-bold">{dept.present}</span>
                      </td>
                      <td className="text-center py-2.5 px-2">
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-sky-50 dark:bg-sky-900/30 text-sky-600 font-bold">{dept.wfh}</span>
                      </td>
                      <td className="text-center py-2.5 px-2">
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-amber-50 dark:bg-amber-900/30 text-amber-600 font-bold">{dept.leave}</span>
                      </td>
                      <td className="text-center py-2.5 px-2">
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-rose-50 dark:bg-rose-900/30 text-rose-600 font-bold">{dept.absent}</span>
                      </td>
                      <td className="text-center py-2.5 px-3">
                        <span className={`inline-flex items-center justify-center px-2 py-1 rounded-lg text-[10px] font-bold ${
                          dept.pct >= 80 ? "bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300" :
                          dept.pct >= 60 ? "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300" :
                          "bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-300"
                        }`}>{dept.pct}%</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs text-gray-400 text-center py-6">No departments</p>
          )}
        </Card>

        {/* Live Feed — Enhanced with better visuals */}
        <Card className="p-5 lg:col-span-4 relative overflow-hidden">
          <div className="absolute -top-8 -right-8 w-28 h-28 bg-gradient-to-br from-amber-100/40 to-rose-100/40 dark:from-amber-900/10 dark:to-rose-900/10 rounded-full blur-2xl" />

          <div className="relative">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-gradient-to-br from-amber-500 to-rose-500">
                <Zap className="h-3.5 w-3.5 text-white" />
              </div>
              Live Activity
              <span className="ml-auto flex items-center gap-1.5 text-[10px] font-medium text-teal-600 bg-teal-50 dark:bg-teal-900/30 px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse" />
                Live
              </span>
            </h3>

            {/* Recent check-ins */}
            {recentCheckIns.length > 0 && (
              <div className="mb-4">
                <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <LogIn className="h-3 w-3 text-teal-500" /> Recent Check-ins
                </p>
                <div className="space-y-2">
                  {recentCheckIns.map(({ employee, summary }) => (
                    <div
                      key={employee.id}
                      onClick={() => handleEmployeeClick(employee.employeeId)}
                      className="flex items-center gap-2.5 p-2 -mx-2 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-700/50 transition-colors cursor-pointer group"
                    >
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-400 to-teal-500 flex items-center justify-center text-[10px] font-bold text-white shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                        {employee.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-medium text-gray-800 dark:text-gray-200 truncate block hover:text-primary-600 dark:hover:text-primary-400 hover:underline">{employee.name}</span>
                        <span className="text-[10px] text-gray-500">{employee.department}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-mono font-semibold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/30 px-2 py-0.5 rounded">{summary.firstIn}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Who's out */}
            {whosOut.length > 0 && (
              <div>
                <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <UserX className="h-3 w-3 text-rose-400" /> Not Available Today
                </p>
                <div className="space-y-2">
                  {whosOut.map((person) => (
                    <div
                      key={person.id}
                      onClick={() => handleEmployeeClick(person.employeeId)}
                      className="flex items-center gap-2.5 p-2 -mx-2 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-700/50 transition-colors cursor-pointer group"
                    >
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-[10px] font-bold shrink-0 group-hover:scale-105 transition-transform ${
                        person.type === "leave"
                          ? "bg-gradient-to-br from-amber-400 to-orange-500 text-white"
                          : "bg-gradient-to-br from-rose-400 to-red-500 text-white"
                      }`}>
                        {person.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-medium text-gray-800 dark:text-gray-200 truncate block hover:text-primary-600 dark:hover:text-primary-400 hover:underline">{person.name}</span>
                        <span className="text-[10px] text-gray-500">{person.dept}</span>
                      </div>
                      <Badge variant={person.type === "leave" ? "warning" : "danger"} size="sm" dot>
                        {person.type === "leave" ? "Leave" : "Not Marked"}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {recentCheckIns.length === 0 && whosOut.length === 0 && (
              <div className="text-center py-8">
                <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-dark-700 flex items-center justify-center mx-auto mb-3">
                  <Eye className="h-5 w-5 text-gray-400" />
                </div>
                <p className="text-xs text-gray-400">No activity yet today</p>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* ── Row 2 : Monthly Trend Chart + Leave Requests ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Monthly Trend — Enhanced Area Chart */}
        <Card className="p-5 relative overflow-hidden">
          <div className="absolute -bottom-20 -right-20 w-48 h-48 bg-gradient-to-br from-primary-100/30 to-teal-100/30 dark:from-primary-900/10 dark:to-teal-900/10 rounded-full blur-3xl" />

          <div className="relative">
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-gradient-to-br from-primary-500 to-indigo-500">
                  <BarChart2 className="h-3.5 w-3.5 text-white" />
                </div>
                Monthly Trend
              </h3>
              <div className="flex items-center gap-1">
                <Target className="h-3.5 w-3.5 text-gray-400" />
                <span className="text-[10px] text-gray-500">This Month</span>
              </div>
            </div>
            <p className="text-[11px] text-gray-400 mb-4 ml-9">Weekly attendance breakdown</p>

            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} barCategoryGap="20%">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="week" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<ChartTooltip />} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 10, paddingTop: 8 }} />
                  <Bar dataKey="present" name="Office" stackId="a" fill={ATTENDANCE_STATUS.present_office.chartColor} radius={[0, 0, 0, 0]} maxBarSize={45} />
                  <Bar dataKey="wfh" name="WFH" stackId="a" fill={ATTENDANCE_STATUS.present_wfh.chartColor} maxBarSize={45} />
                  <Bar dataKey="leave" name="Leave" stackId="a" fill={ATTENDANCE_STATUS.leave.chartColor} maxBarSize={45} />
                  <Bar dataKey="absent" name="Not Marked" stackId="a" fill={ATTENDANCE_STATUS.absent.chartColor} radius={[4, 4, 0, 0]} maxBarSize={45} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>

        {/* Leave Requests — Enhanced */}
        <Card className="p-5 relative overflow-hidden">
          <div className="absolute -top-12 -left-12 w-36 h-36 bg-gradient-to-br from-amber-100/30 to-orange-100/30 dark:from-amber-900/10 dark:to-orange-900/10 rounded-full blur-3xl" />

          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500">
                  <FileText className="h-3.5 w-3.5 text-white" />
                </div>
                Leave Requests
              </h3>
              <Link to="/admin/leave-approvals" className="text-[10px] font-semibold text-primary-600 hover:text-primary-700 flex items-center gap-1 px-2 py-1 rounded-md hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors">
                View all <ChevronRight className="h-3 w-3" />
              </Link>
            </div>
            {pagedLeaves.length > 0 ? (
              <div className="space-y-2">
                {pagedLeaves.map((leave) => {
                  const emp = employees.find((e) => e.employeeId === leave.employeeId);
                  const statusColors: Record<string, string> = {
                    approved: "from-teal-400 to-emerald-500",
                    pending: "from-amber-400 to-orange-500",
                    rejected: "from-rose-400 to-red-500",
                    cancelled: "from-gray-400 to-slate-500",
                    withdrawn: "from-gray-400 to-slate-500",
                  };
                  return (
                    <div key={leave.id} className="flex items-center justify-between p-3 rounded-xl border border-gray-100 dark:border-dark-700 hover:bg-gray-50 dark:hover:bg-dark-700/50 hover:border-gray-200 dark:hover:border-dark-600 transition-all cursor-pointer group">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${statusColors[leave.status] || statusColors.cancelled} flex items-center justify-center text-[11px] font-bold text-white shrink-0 shadow-sm group-hover:scale-105 transition-transform`}>
                          {leave.employeeName.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">{leave.employeeName}</p>
                          <p className="text-[10px] text-gray-500 truncate">
                            {emp?.department ? `${emp.department} · ` : ""}{LEAVE_TYPE_INFO[leave.type]?.label}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-semibold text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-dark-700 px-2 py-0.5 rounded">{leave.days}d</span>
                        <Badge
                          variant={leave.status === "approved" ? "success" : leave.status === "pending" ? "warning" : leave.status === "rejected" ? "danger" : "neutral"}
                          size="sm" dot
                        >
                          {leave.status.charAt(0).toUpperCase() + leave.status.slice(1)}
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-dark-700 flex items-center justify-center mx-auto mb-3">
                  <FileText className="h-5 w-5 text-gray-400" />
                </div>
                <p className="text-xs text-gray-400">No leave requests</p>
              </div>
            )}
            <Pagination currentPage={leavePage} totalPages={totalLeavePages} totalItems={recentLeaves.length} pageSize={leavePageSize} onPageChange={setLeavePage} />
          </div>
        </Card>
      </div>


      {/* Employee Detail Modal */}
      <EmployeeDetailModal
        isOpen={showEmployeeModal}
        onClose={() => {
          setShowEmployeeModal(false);
          setSelectedEmployee(null);
        }}
        employee={selectedEmployee}
      />
    </div>
  );
};

const AdminDashboard: FC = () => (
  <AccessGuard roles={["admin"]} fallback="redirect">
    <AdminDashboardContent />
  </AccessGuard>
);

export default AdminDashboard;
