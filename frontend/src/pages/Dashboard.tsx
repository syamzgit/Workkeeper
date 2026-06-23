import { FC, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import { Badge, Card } from "@/components/UI";
import { useAuthStore } from "@/store/authStore";
import { useAttendanceStore, today } from "@/store/attendanceStore";
import { useLeaveStore, LEAVE_TYPE_INFO } from "@/store/leaveStore";
import { useTeamAccess } from "@/hooks/useTeamAccess";
import { ATTENDANCE_STATUS } from "@/constants/statusLabels";
import {
  ArrowDownCircle, ArrowUpCircle, Clock, Home,
  Briefcase, ChevronRight, BarChart2, CalendarDays, Timer,
  Zap, Bell, Users, AlertCircle,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from "recharts";

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/* ── Leave Progress Bar ── */
const LeaveProgressBar: FC<{ used: number; total: number; label: string; color: string }> = ({ used, total, label, color }) => {
  const remaining = total - used;
  const pct = total > 0 ? (used / total) * 100 : 0;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-gray-700 dark:text-gray-300">{label}</span>
        <span className="text-gray-500">
          <span className="font-semibold text-gray-900 dark:text-white">{remaining}</span>
          <span className="text-gray-400"> / {total}</span>
        </span>
      </div>
      <div className="h-2 bg-gray-100 dark:bg-dark-700 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
    </div>
  );
};

const Dashboard: FC = () => {
  const { user } = useAuthStore();
  const attStore = useAttendanceStore();
  const leaveStore = useLeaveStore();
  const { hasTeamAccess, directReportIds } = useTeamAccess();
  const empId = user?.employeeId || "";
  const todayStr = today();

  useEffect(() => {
    useLeaveStore.getState().loadLeaves();
  }, []);

  // ── Attendance data ──
  const todaySummary = attStore.getDailySummary(empId, todayStr);
  const weekSummaries = attStore.getWeekSummaries(empId);
  const monthSummaries = attStore.getMonthSummaries(empId);

  const weekChartData = useMemo(() =>
    weekSummaries.map((s) => {
      const d = new Date(s.date + "T00:00:00");
      return { day: DAY_LABELS[d.getDay()], hours: s.totalHours, status: s.status, date: s.date };
    }), [weekSummaries]);

  const monthStats = useMemo(() => {
    const workDays = monthSummaries.filter((d) => d.status !== "weekend" && d.status !== "holiday");
    const present = workDays.filter((d) => d.entries.length > 0 && !d.isWfh).length;
    const wfh = workDays.filter((d) => d.isWfh).length;
    const totalHours = monthSummaries.reduce((s, d) => s + d.totalHours, 0);
    const avgHours = (present + wfh) > 0 ? totalHours / (present + wfh) : 0;
    return { present, wfh, totalHours, avgHours, totalWorkDays: workDays.length };
  }, [monthSummaries]);

  const attendanceRate = useMemo(() =>
    monthStats.totalWorkDays === 0 ? 0 : Math.round(((monthStats.present + monthStats.wfh) / monthStats.totalWorkDays) * 100),
  [monthStats]);

  // ── Leave data ──
  const leaveBalances = useMemo(() => {
    if (!user) return [];
    return leaveStore.getBalances(empId, user.status, user.organizationExperience || 0);
  }, [leaveStore, empId, user]);

  const mainLeaveBalances = useMemo(() => leaveBalances.filter((b) => b.totalDays > 0).slice(0, 4), [leaveBalances]);
  const totalRemainingLeaves = mainLeaveBalances.reduce((s, b) => s + b.remainingDays, 0);

  const allLeaves = leaveStore.getAllLeaves();
  const myLeaves = useMemo(() => allLeaves.filter((l) => l.employeeId === empId), [allLeaves, empId]);
  const myPendingLeaves = myLeaves.filter((l) => l.status === "pending");

  // Team leaves for managers - who is on leave today
  const todaysTeamLeaves = useMemo(() => {
    if (!hasTeamAccess) return [];
    return allLeaves.filter((l) =>
      l.status === "approved" &&
      l.startDate <= todayStr &&
      l.endDate >= todayStr &&
      directReportIds.has(l.employeeId)
    );
  }, [allLeaves, todayStr, hasTeamAccess, directReportIds]);

  // Pending team leave requests for managers
  const pendingTeamLeaves = useMemo(() => {
    if (!hasTeamAccess) return [];
    return allLeaves.filter((l) => l.status === "pending" && directReportIds.has(l.employeeId));
  }, [allLeaves, hasTeamAccess, directReportIds]);

  // ── Status ──
  const isCheckedIn = todaySummary.entries.length > 0;
  const isWfh = todaySummary.isWfh;
  const todayStatusLabel = isWfh ? "Working from Home" : isCheckedIn ? "In Office" : "Not Checked In";
  const todayStatusColor = isWfh ? "info" : isCheckedIn ? "success" : "neutral";
  const greeting = new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening";
  const todayDate = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  // Leave colors
  const LEAVE_COLORS = ["#14b8a6", "#38bdf8", "#a855f7", "#f59e0b"];

  return (
    <div className="space-y-6">
      {/* ══════════════════════════════════════════════════════════════ */}
      {/* HEADER SECTION                                                 */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Good {greeting}, {user?.name?.split(" ")[0]}!
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
            <CalendarDays className="h-4 w-4" />
            {todayDate}
          </p>
        </div>
        {myPendingLeaves.length > 0 && (
          <div className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 text-xs font-medium">
            <Bell className="h-3.5 w-3.5" />
            {myPendingLeaves.length} leave request{myPendingLeaves.length > 1 ? "s" : ""} pending
          </div>
        )}
      </div>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* TODAY'S STATUS - HERO CARD                                     */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <Card className="p-0 overflow-hidden">
        <div className={`px-6 py-5 ${
          isWfh ? "bg-gradient-to-r from-sky-500 to-cyan-500" :
          isCheckedIn ? "bg-gradient-to-r from-teal-500 to-emerald-500" :
          "bg-gradient-to-r from-gray-400 to-gray-500"
        }`}>
          <div className="flex items-center justify-between">
            <div className="text-white">
              <div className="flex items-center gap-2 mb-1">
                {isWfh ? <Home className="h-5 w-5" /> : isCheckedIn ? <Briefcase className="h-5 w-5" /> : <Clock className="h-5 w-5" />}
                <span className="text-sm font-medium opacity-90">Today's Status</span>
              </div>
              <h2 className="text-2xl font-bold">{todayStatusLabel}</h2>
            </div>
            <Badge variant={todayStatusColor} size="lg" dot className="bg-white/20 text-white border-0">
              {isCheckedIn ? "Active" : "Inactive"}
            </Badge>
          </div>
        </div>
        <div className="px-6 py-4 bg-white dark:bg-dark-800">
          <div className="grid grid-cols-4 gap-6">
            <div className="text-center">
              <div className="flex items-center justify-center gap-1.5 text-teal-600 mb-1">
                <ArrowDownCircle className="h-4 w-4" />
                <span className="text-xs font-medium">First In</span>
              </div>
              <p className="text-xl font-bold text-gray-900 dark:text-white font-mono">
                {todaySummary.firstIn || "--:--"}
              </p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1.5 text-rose-500 mb-1">
                <ArrowUpCircle className="h-4 w-4" />
                <span className="text-xs font-medium">Last Out</span>
              </div>
              <p className="text-xl font-bold text-gray-900 dark:text-white font-mono">
                {todaySummary.lastOut || "--:--"}
              </p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1.5 text-primary-600 mb-1">
                <Timer className="h-4 w-4" />
                <span className="text-xs font-medium">Total Hours</span>
              </div>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {todaySummary.totalHours > 0 ? `${todaySummary.totalHours.toFixed(1)}h` : "--"}
              </p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1.5 text-indigo-600 mb-1">
                <Zap className="h-4 w-4" />
                <span className="text-xs font-medium">Punches</span>
              </div>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {todaySummary.entries.length}
              </p>
            </div>
          </div>
        </div>
      </Card>


      {/* ══════════════════════════════════════════════════════════════ */}
      {/* MANAGER: TEAM LEAVES TODAY (Compact)                            */}
      {/* ══════════════════════════════════════════════════════════════ */}
      {hasTeamAccess && (
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                <Users className="h-4.5 w-4.5 text-amber-600" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Team Leaves Today</h3>
                <p className="text-xs text-gray-500">
                  {todaysTeamLeaves.length === 0
                    ? "All members available"
                    : `${todaysTeamLeaves.length} member${todaysTeamLeaves.length > 1 ? "s" : ""} on leave`}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {pendingTeamLeaves.length > 0 && (
                <Link to="/leave-approvals" className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-900/20 text-amber-600 text-xs font-medium hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {pendingTeamLeaves.length} Pending
                </Link>
              )}
            </div>
          </div>

          {todaysTeamLeaves.length > 0 && (
            <div className="mt-3 pt-3 border-t border-gray-100 dark:border-dark-700">
              <div className="flex flex-wrap gap-2">
                {todaysTeamLeaves.slice(0, 6).map((leave) => (
                  <div key={leave.id} className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800/30" title={`${leave.employeeName} - ${LEAVE_TYPE_INFO[leave.type]?.label || leave.type} (${leave.startDate} to ${leave.endDate})`}>
                    <div className="w-6 h-6 rounded-md bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-[10px] font-bold text-white">
                      {leave.employeeName.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                    </div>
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{leave.employeeName.split(" ")[0]}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-800/50 text-amber-700 dark:text-amber-300">{leave.days}d</span>
                  </div>
                ))}
                {todaysTeamLeaves.length > 6 && (
                  <Link to="/team" className="flex items-center px-2.5 py-1.5 rounded-lg bg-gray-50 dark:bg-dark-700 text-xs text-gray-500 hover:bg-gray-100 dark:hover:bg-dark-600 transition-colors">
                    +{todaysTeamLeaves.length - 6} more
                  </Link>
                )}
              </div>
            </div>
          )}
        </Card>
      )}

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* WEEKLY CHART + LEAVE BALANCE ROW                               */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Weekly Hours Chart */}
        <Card className="p-5 lg:col-span-3">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <BarChart2 className="h-4 w-4 text-primary-500" />
              This Week's Hours
            </h3>
            <Link to="/reports" className="text-xs text-primary-600 font-medium hover:text-primary-700 flex items-center gap-1">
              View Reports <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekChartData} barCategoryGap="20%">
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} domain={[0, 12]} unit="h" axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: "rgba(99, 102, 241, 0.1)" }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const h = payload[0].value as number;
                    if (h === 0) return null;
                    return (
                      <div className="bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-600 rounded-lg px-3 py-2 shadow-lg text-xs">
                        <p className="font-semibold text-gray-900 dark:text-white">{payload[0].payload?.day}</p>
                        <p className="text-primary-600 font-medium">{h.toFixed(1)} hours</p>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="hours" radius={[6, 6, 0, 0]} maxBarSize={40}>
                  {weekChartData.map((entry, i) => (
                    <Cell key={i} fill={
                      entry.status === "weekend" ? "#e2e8f0"
                      : entry.status === "wfh" ? ATTENDANCE_STATUS.present_wfh.chartColor
                      : entry.hours >= 8 ? ATTENDANCE_STATUS.present_office.chartColor
                      : entry.hours >= 4 ? ATTENDANCE_STATUS.leave.chartColor
                      : entry.hours > 0 ? ATTENDANCE_STATUS.absent.chartColor
                      : "#e2e8f0"
                    } />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 mt-3 pt-3 border-t border-gray-100 dark:border-dark-700">
            <span className="flex items-center gap-1.5 text-xs text-gray-500">
              <span className="w-3 h-3 rounded" style={{ backgroundColor: ATTENDANCE_STATUS.present_office.chartColor }} />
              8h+ (Full Day)
            </span>
            <span className="flex items-center gap-1.5 text-xs text-gray-500">
              <span className="w-3 h-3 rounded" style={{ backgroundColor: ATTENDANCE_STATUS.present_wfh.chartColor }} />
              WFH
            </span>
            <span className="flex items-center gap-1.5 text-xs text-gray-500">
              <span className="w-3 h-3 rounded" style={{ backgroundColor: ATTENDANCE_STATUS.leave.chartColor }} />
              4-8h
            </span>
            <span className="flex items-center gap-1.5 text-xs text-gray-500">
              <span className="w-3 h-3 rounded" style={{ backgroundColor: ATTENDANCE_STATUS.absent.chartColor }} />
              &lt;4h
            </span>
          </div>
        </Card>

        {/* Leave Balance */}
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-amber-500" />
              Leave Balance
            </h3>
            <Link to="/leave" className="text-xs text-primary-600 font-medium hover:text-primary-700 flex items-center gap-1">
              Apply Leave <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {mainLeaveBalances.length > 0 ? (
            <div className="space-y-4">
              {mainLeaveBalances.map((b, i) => (
                <LeaveProgressBar
                  key={b.type}
                  used={b.usedDays}
                  total={b.totalDays}
                  label={b.label.replace(" Leave", "")}
                  color={LEAVE_COLORS[i % LEAVE_COLORS.length]}
                />
              ))}
            </div>
          ) : (
            <div className="py-8 text-center">
              <CalendarDays className="h-10 w-10 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-400">No leave data available</p>
            </div>
          )}

          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-dark-700 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">Total Remaining</p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">{totalRemainingLeaves} days</p>
            </div>
            <Link to="/leave" className="px-4 py-2 text-xs font-medium rounded-lg bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 hover:bg-primary-100 dark:hover:bg-primary-900/50 transition-colors">
              Request Leave
            </Link>
          </div>
        </Card>
      </div>  
    </div>
  );
};

export default Dashboard;
