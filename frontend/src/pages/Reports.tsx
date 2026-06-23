import { FC, useMemo, useState } from "react";
import { Card, Button } from "@/components/UI";
import { useAuthStore } from "@/store/authStore";
import { useAttendanceStore } from "@/store/attendanceStore";
import { useLeaveStore, LEAVE_TYPE_INFO } from "@/store/leaveStore";
import { ATTENDANCE_STATUS, CHART_COLOR_ARRAY } from "@/constants/statusLabels";
import { BarChart3, Download, FileText, TrendingUp, ChevronLeft, ChevronRight, Calendar } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from "recharts";

/* ── Shared export helpers ── */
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
  w.document.write(`<html><head><title>${title}</title><style>body{font-family:system-ui;margin:40px;color:#1e293b}h1{font-size:20px;margin-bottom:8px}table{width:100%;border-collapse:collapse;margin-top:16px;font-size:13px}th,td{border:1px solid #e2e8f0;padding:8px 12px;text-align:left}th{background:#f8fafc;font-weight:600}tr:nth-child(even){background:#f8fafc}.text-right{text-align:right}.print-btn{margin-bottom:20px;padding:8px 20px;background:#0d9488;color:#fff;border:none;border-radius:6px;cursor:pointer}@media print{.print-btn{display:none}}</style></head><body><button class="print-btn" onclick="window.print()">Print / Save as PDF</button><h1>${title}</h1>${content}</body></html>`);
  w.document.close();
};

/* ── Chart Tooltip ── */
const ChartTooltip: FC<{ active?: boolean; payload?: Array<{ value: number; payload?: { name?: string; day?: string; date?: string } }>; label?: string }> = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const h = payload[0].value;
  if (h === 0) return null;
  return (
    <div className="bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-600 rounded-lg px-3 py-2 shadow-dropdown text-xs">
      <p className="font-medium text-gray-900 dark:text-white">{label}</p>
      <p className="text-gray-500 mt-0.5">{typeof h === "number" ? `${h.toFixed(1)} hours` : h}</p>
    </div>
  );
};

const Reports: FC = () => {
  const { user } = useAuthStore();
  const attStore = useAttendanceStore();
  const leaveStore = useLeaveStore();
  const empId = user?.employeeId || "";
  const empName = user?.name || "Employee";

  const [view, setView] = useState<"week" | "month">("week");

  // Month selector for historical data
  const today = new Date();
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth());
  const [selectedYear, setSelectedYear] = useState(today.getFullYear());

  const isCurrentMonth = selectedMonth === today.getMonth() && selectedYear === today.getFullYear();

  // Get summaries for selected period
  const summaries = useMemo(() => {
    if (view === "week") {
      // For week view, get the week containing the 15th of selected month (middle of month)
      // If current month, use current week
      if (isCurrentMonth) {
        return attStore.getWeekSummaries(empId);
      }
      // For past months, show the last week of that month
      const lastDayOfMonth = new Date(selectedYear, selectedMonth + 1, 0);
      const weekStart = new Date(lastDayOfMonth);
      weekStart.setDate(lastDayOfMonth.getDate() - lastDayOfMonth.getDay()); // Go to Sunday

      const days: ReturnType<typeof attStore.getDailySummary>[] = [];
      for (let i = 0; i < 7; i++) {
        const d = new Date(weekStart);
        d.setDate(weekStart.getDate() + i);
        const dateStr = d.toISOString().split("T")[0];
        const summary = attStore.getDailySummary(empId, dateStr);
        days.push({
          ...summary,
          date: dateStr,
          status: d.getDay() === 0 || d.getDay() === 6 ? "weekend" : summary.entries.length > 0 ? (summary.isWfh ? "wfh" : "present") : "absent",
        });
      }
      return days;
    }

    // Get month summaries for selected month/year
    const firstDay = new Date(selectedYear, selectedMonth, 1);
    const lastDay = new Date(selectedYear, selectedMonth + 1, 0);
    const days: ReturnType<typeof attStore.getDailySummary>[] = [];

    for (let d = new Date(firstDay); d <= lastDay; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split("T")[0];
      const summary = attStore.getDailySummary(empId, dateStr);
      days.push({
        ...summary,
        date: dateStr,
        status: d.getDay() === 0 || d.getDay() === 6 ? "weekend" : summary.entries.length > 0 ? (summary.isWfh ? "wfh" : "present") : "absent",
      });
    }
    return days;
  }, [view, attStore, empId, selectedMonth, selectedYear, isCurrentMonth]);

  // Navigate months
  const goToPrevMonth = () => {
    if (selectedMonth === 0) {
      setSelectedMonth(11);
      setSelectedYear(selectedYear - 1);
    } else {
      setSelectedMonth(selectedMonth - 1);
    }
  };

  const goToNextMonth = () => {
    if (isCurrentMonth) return; // Don't go to future
    if (selectedMonth === 11) {
      setSelectedMonth(0);
      setSelectedYear(selectedYear + 1);
    } else {
      setSelectedMonth(selectedMonth + 1);
    }
  };

  const goToCurrentMonth = () => {
    setSelectedMonth(today.getMonth());
    setSelectedYear(today.getFullYear());
  };

  const myLeaves = leaveStore.getEmployeeLeaves(empId);

  const chartData = useMemo(() =>
    summaries.map((s) => {
      const d = new Date(s.date + "T00:00:00");
      return {
        name: view === "week" ? ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()] : `${d.getDate()}`,
        hours: s.totalHours,
        status: s.status,
      };
    }), [summaries, view]);

  const totalHours = summaries.reduce((s, d) => s + d.totalHours, 0);
  const workingDays = summaries.filter((s) => s.entries.length > 0).length;
  const avgHours = workingDays > 0 ? totalHours / workingDays : 0;
  const wfhDays = summaries.filter((s) => s.isWfh).length;

  const leaveUsage = useMemo(() => {
    const map = new Map<string, number>();
    myLeaves.filter((l) => l.status === "approved").forEach((l) => {
      const label = LEAVE_TYPE_INFO[l.type]?.label || l.type;
      map.set(label, (map.get(label) || 0) + l.days);
    });
    return Array.from(map.entries()).map(([name, days]) => ({ name, days }));
  }, [myLeaves]);

  const handleExportCSV = () => {
    const headers = ["Date", "First IN", "Last OUT", "Hours", "Status", "WFH"];
    const rows = summaries.map((s) => [s.date, s.firstIn || "—", s.lastOut || "—", s.totalHours.toFixed(1), s.status, s.isWfh ? "Yes" : "No"]);
    exportCSV(headers, rows, `attendance-report-${empId}-${view}.csv`);
  };

  const handleExportPDF = () => {
    const rows = summaries.map((s) =>
      `<tr><td>${s.date}</td><td>${s.firstIn || "—"}</td><td>${s.lastOut || "—"}</td><td class="text-right">${s.totalHours.toFixed(1)}h</td><td>${s.status}</td><td>${s.isWfh ? "Yes" : "No"}</td></tr>`
    ).join("");
    exportPDF("Attendance Report", `<p>Employee: ${empName} (${empId}) &middot; Period: ${view}</p><table><thead><tr><th>Date</th><th>First IN</th><th>Last OUT</th><th class="text-right">Hours</th><th>Status</th><th>WFH</th></tr></thead><tbody>${rows}</tbody></table><p style="margin-top:16px">Total Hours: <strong>${totalHours.toFixed(1)}h</strong> &middot; Working Days: <strong>${workingDays}</strong> &middot; Avg: <strong>${avgHours.toFixed(1)}h/day</strong></p>`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Reports</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Attendance trends and leave analytics</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={handleExportCSV}>
            <Download className="h-4 w-4 mr-1" /> CSV
          </Button>
          <Button variant="secondary" size="sm" onClick={handleExportPDF}>
            <FileText className="h-4 w-4 mr-1" /> PDF
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: `Total Hours (${view})`, value: `${totalHours.toFixed(1)}h`, bg: "stat-teal" },
          { label: "Working Days", value: workingDays, bg: "stat-green" },
          { label: "Avg Hours/Day", value: `${avgHours.toFixed(1)}h`, bg: "stat-purple" },
          { label: "WFH Days", value: wfhDays, bg: "stat-blue" },
        ].map((s) => (
          <Card key={s.label} className={`p-4 ${s.bg}`}>
            <p className="text-[10px] font-medium text-gray-500 uppercase tracking-wider">{s.label}</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{s.value}</p>
          </Card>
        ))}
      </div>

      {/* Chart */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-1.5">
            <BarChart3 className="h-4 w-4 text-primary-500" /> Working Hours
          </h3>
          <div className="flex items-center gap-3">
            {/* Month Picker Calendar */}
            <div className="flex items-center gap-2">
              <button
                onClick={goToPrevMonth}
                className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-700 text-gray-500 transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="relative">
                <Calendar className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-primary-500 pointer-events-none" />
                <input
                  type="month"
                  value={`${selectedYear}-${String(selectedMonth + 1).padStart(2, "0")}`}
                  max={`${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`}
                  onChange={(e) => {
                    const [y, m] = e.target.value.split("-").map(Number);
                    setSelectedYear(y);
                    setSelectedMonth(m - 1);
                  }}
                  className="pl-8 pr-2 py-1.5 text-xs font-medium border border-gray-200 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-800 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-primary-500/30 w-[130px] cursor-pointer"
                />
              </div>
              <button
                onClick={goToNextMonth}
                disabled={isCurrentMonth}
                className={`p-1.5 rounded-lg transition-colors ${
                  isCurrentMonth
                    ? "text-gray-300 dark:text-gray-600 cursor-not-allowed"
                    : "hover:bg-gray-100 dark:hover:bg-dark-700 text-gray-500"
                }`}
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              {!isCurrentMonth && (
                <button
                  onClick={goToCurrentMonth}
                  className="text-xs text-primary-600 font-medium hover:text-primary-700"
                >
                  Today
                </button>
              )}
            </div>

            {/* Week/Month Toggle */}
            <div className="flex bg-gray-100 dark:bg-dark-800 rounded-lg p-0.5">
              {(["week", "month"] as const).map((v) => (
                <button key={v} onClick={() => setView(v)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${view === v ? "bg-white dark:bg-dark-700 text-primary-600 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
                  {v.charAt(0).toUpperCase() + v.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barCategoryGap="18%">
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94a3b8" }} />
              <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} domain={[0, 12]} unit="h" />
              <Tooltip cursor={{ fill: "transparent" }} content={<ChartTooltip />} />
              <Bar dataKey="hours" radius={[6, 6, 0, 0]} maxBarSize={28}>
                {chartData.map((entry, i) => (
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
        <div className="flex justify-center gap-4 mt-2 text-[10px] text-gray-400">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full" style={{ backgroundColor: ATTENDANCE_STATUS.present_office.chartColor }} /> 8h+</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full" style={{ backgroundColor: ATTENDANCE_STATUS.present_wfh.chartColor }} /> WFH</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full" style={{ backgroundColor: ATTENDANCE_STATUS.leave.chartColor }} /> 4-8h</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full" style={{ backgroundColor: ATTENDANCE_STATUS.absent.chartColor }} /> &lt;4h</span>
        </div>
      </Card>

      {/* Leave Usage */}
      <Card className="p-5">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-1.5">
          <TrendingUp className="h-4 w-4 text-primary-500" /> Leave Usage
        </h3>
        {leaveUsage.length > 0 ? (
          <div className="space-y-2.5">
            {leaveUsage.map((l, i) => {
              const maxDays = Math.max(...leaveUsage.map((u) => u.days));
              const pct = maxDays > 0 ? (l.days / maxDays) * 100 : 0;
              return (
                <div key={l.name}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-gray-700 dark:text-gray-300">{l.name}</span>
                    <span className="font-semibold text-gray-900 dark:text-white">{l.days}d</span>
                  </div>
                  <div className="h-2 bg-gray-100 dark:bg-dark-700 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: CHART_COLOR_ARRAY[i % CHART_COLOR_ARRAY.length] }} />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-gray-400 text-center py-6">No approved leaves yet</p>
        )}
      </Card>
    </div>
  );
};

export default Reports;
