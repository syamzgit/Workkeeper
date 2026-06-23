import { FC, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowDownCircle,
  ArrowUpCircle,
  Clock,
  Edit2,
  Home,
  Trash2,
  Calendar,
  BarChart3,
} from "lucide-react";
import { Badge, Button, Card, Modal, Dialog, MiniCalendar } from "@/components/UI";
import { useAuthStore } from "@/store/authStore";
import {
  useAttendanceStore,
  today,
  yesterday,
  nowTime,
  type AttendanceEntry,
} from "@/store/attendanceStore";
import { useNotificationStore } from "@/store/notificationStore";
import { useConfigStore } from "@/store/configStore";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

type ChartView = "day" | "week" | "month";
const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const Attendance: FC = () => {
  const { user } = useAuthStore();
  const store = useAttendanceStore();
  const { addNotification } = useNotificationStore();
  const { getWarningsForDate } = useConfigStore();


  const empId = user?.employeeId || "";
  const empName = user?.name || "";


  // ── State ──
  const [wfh, setWfh] = useState(false);
  const [recordingFor, setRecordingFor] = useState<"today" | "yesterday">("today");
  const [yesterdayTime, setYesterdayTime] = useState("");
  const [chartView, setChartView] = useState<ChartView>("week");
  const [selectedCalDate, setSelectedCalDate] = useState(today());
  const [editModal, setEditModal] = useState(false);
  const [editEntry, setEditEntry] = useState<AttendanceEntry | null>(null);
  const [editTime, setEditTime] = useState("");
  const [editWfh, setEditWfh] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AttendanceEntry | null>(null);
  const [showWarningDialog, setShowWarningDialog] = useState(false);
  const [warningMessages, setWarningMessages] = useState<string[]>([]);
  const [pendingAction, setPendingAction] = useState<"in" | "out" | null>(null);

  // ── Derived ──
  const todayStr = today();
  const yesterdayStr = yesterday();
  const activeDate = recordingFor === "today" ? todayStr : yesterdayStr;
  const nextAction = store.getNextAction(empId, activeDate);
  const todayEntries = store.getEntriesForDate(empId, todayStr);
  const todaySummary = store.getDailySummary(empId, todayStr);
  const yesterdayEntries = store.getEntriesForDate(empId, yesterdayStr);
  const yesterdaySummary = store.getDailySummary(empId, yesterdayStr);
  const activeSummary = recordingFor === "today" ? todaySummary : yesterdaySummary;
  const activeEntries = recordingFor === "today" ? todayEntries : yesterdayEntries;

  const dateWarnings = getWarningsForDate(activeDate, user?.office);
  const hasWarnings = dateWarnings.length > 0;

  // ── Punch ──
  const handlePunch = () => {
    if (recordingFor === "yesterday" && !yesterdayTime) return;
    if (hasWarnings) {
      setPendingAction(nextAction);
      setWarningMessages(dateWarnings);
      setShowWarningDialog(true);
      return;
    }
    executePunch(nextAction);
  };

  const executePunch = (type: "in" | "out") => {
    const time = recordingFor === "today" ? nowTime() : yesterdayTime;
    if (!time) return;
    store.addEntry({
      employeeId: empId,
      employeeName: empName,
      date: activeDate,
      type,
      time,
      source: "manual",
      workingFromHome: wfh,
    });
    addNotification({
      title: type === "in" ? "Checked In" : "Checked Out",
      message: `${type === "in" ? "IN" : "OUT"} recorded at ${time} for ${recordingFor}${wfh ? " — WFH" : ""}`,
      type: "success",
    });
    if (recordingFor === "yesterday") setYesterdayTime("");
  };

  const confirmWarningPunch = () => {
    if (pendingAction) executePunch(pendingAction);
    setShowWarningDialog(false);
    setPendingAction(null);
  };

  // ── Edit (today + yesterday only) ──
  const canEdit = (entry: AttendanceEntry) => {
    if (entry.source === "biometric") return false;
    return entry.date === todayStr || entry.date === yesterdayStr;
  };

  const openEdit = (entry: AttendanceEntry) => {
    if (!canEdit(entry)) return;
    setEditEntry(entry);
    setEditTime(entry.time);
    setEditWfh(entry.workingFromHome);
    setEditModal(true);
  };

  const saveEdit = () => {
    if (!editEntry) return;
    store.editEntry(editEntry.id, { time: editTime, workingFromHome: editWfh }, "self");
    addNotification({
      title: "Entry Updated",
      message: `Attendance updated to ${editTime}.`,
      type: "success",
    });
    setEditModal(false);
    setEditEntry(null);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    store.deleteEntry(deleteTarget.id);
    addNotification({
      title: "Entry Deleted",
      message: `${deleteTarget.type.toUpperCase()} at ${deleteTarget.time} deleted.`,
      type: "info",
    });
    setDeleteTarget(null);
  };

  // ── Chart ──
  type ChartDatum = { name: string; hours: number; status: string };
  const chartData: ChartDatum[] = useMemo(() => {
    if (chartView === "day") {
      return todayEntries.map((e) => ({
        name: e.time,
        hours: e.type === "in" ? 1 : 0,
        status: e.type,
      }));
    }
    const summaries = chartView === "week" ? store.getWeekSummaries(empId) : store.getMonthSummaries(empId);
    return summaries.map((s) => {
      const d = new Date(s.date + "T00:00:00");
      return {
        name: chartView === "week" ? DAY_LABELS[d.getDay()] : `${d.getDate()}`,
        hours: s.totalHours,
        status: s.status,
      };
    });
  }, [chartView, empId, store, todayEntries]);

  // ── Entry Row Component ──
  const EntryRow: FC<{ entry: AttendanceEntry; dateLabel: string }> = ({ entry, dateLabel }) => (
    <div className="flex items-center justify-between gap-3 py-3 border-b border-gray-100 dark:border-dark-700 last:border-0">
      <div className="flex items-center gap-3 min-w-0">
        <div className={`p-1.5 rounded-lg shrink-0 ${entry.type === "in" ? "bg-emerald-50 dark:bg-emerald-900/30" : "bg-rose-50 dark:bg-rose-900/30"}`}>
          {entry.type === "in"
            ? <ArrowDownCircle className="h-4 w-4 text-emerald-500" />
            : <ArrowUpCircle className="h-4 w-4 text-rose-500" />
          }
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Badge variant={entry.type === "in" ? "success" : "danger"} size="sm">{entry.type.toUpperCase()}</Badge>
            <span className="text-sm font-mono font-semibold text-gray-900 dark:text-white">{entry.time}</span>
            {entry.workingFromHome && <Badge variant="info" size="sm" dot>WFH</Badge>}
          </div>
          <p className="text-xs text-gray-400 mt-0.5">
            {dateLabel} &middot; Manual
            {entry.editedAt && <span className="text-amber-500"> &middot; Edited{entry.editedBy ? ` by ${entry.editedBy}` : ""}</span>}
          </p>
        </div>
      </div>
      {canEdit(entry) && (
        <div className="flex gap-1 shrink-0">
          <Button variant="ghost" size="sm" onClick={() => openEdit(entry)}>
            <Edit2 className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(entry)} className="text-rose-500 hover:text-rose-700">
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      )}
    </div>
  );

  // ── Selected Date View Component ──
  const SelectedDateView: FC<{
    date: string;
    todayStr: string;
    yesterdayStr: string;
    empId: string;
    EntryRow: FC<{ entry: AttendanceEntry; dateLabel: string }>;
  }> = ({ date, todayStr, yesterdayStr, empId, EntryRow: Row }) => {
    const attStore = useAttendanceStore();
    const [showAll, setShowAll] = useState(false);
    const INITIAL_COUNT = 4;

    const entries = attStore.getEntriesForDate(empId, date);
    const summary = attStore.getDailySummary(empId, date);
    const isToday = date === todayStr;
    const isYesterday = date === yesterdayStr;
    const isEditable = isToday || isYesterday;

    const visibleEntries = showAll ? entries : entries.slice(0, INITIAL_COUNT);
    const hasMore = entries.length > INITIAL_COUNT;

    const dateObj = new Date(date + "T00:00:00");
    const formattedDate = dateObj.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    return (
      <div>
        {/* Date Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              {isToday ? "Today" : isYesterday ? "Yesterday" : formattedDate}
              {isToday && <Badge variant="success" size="sm" dot>Live</Badge>}
            </h4>
            <p className="text-xs text-gray-500 font-mono mt-0.5">{date}</p>
          </div>
          <Badge variant={entries.length > 0 ? "primary" : "neutral"} size="sm">
            {entries.length} {entries.length === 1 ? "entry" : "entries"}
          </Badge>
        </div>

        {/* Summary Stats */}
        {entries.length > 0 && (
          <div className="grid grid-cols-4 gap-3 mb-4 p-3 rounded-xl bg-gray-50 dark:bg-dark-700/50 border border-gray-100 dark:border-dark-600">
            <div className="text-center">
              <p className="text-[10px] text-gray-500 uppercase tracking-wide">First IN</p>
              <p className="text-sm font-bold font-mono text-emerald-600 mt-0.5">{summary.firstIn || "—"}</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] text-gray-500 uppercase tracking-wide">Last OUT</p>
              <p className="text-sm font-bold font-mono text-rose-600 mt-0.5">{summary.lastOut || "—"}</p>
            </div>
            <div className="text-center">
              <p className="text-[10px] text-gray-500 uppercase tracking-wide">Hours</p>
              <p className={`text-sm font-bold mt-0.5 ${summary.totalHours >= 8 ? "text-emerald-600" : summary.totalHours >= 4 ? "text-amber-600" : "text-rose-600"}`}>
                {summary.totalHours > 0 ? `${summary.totalHours.toFixed(1)}h` : "—"}
              </p>
            </div>
            <div className="text-center">
              <p className="text-[10px] text-gray-500 uppercase tracking-wide">Status</p>
              <p className="text-sm font-bold mt-0.5">
                {summary.isWfh ? <span className="text-sky-600">WFH</span> : <span className="text-teal-600">Office</span>}
              </p>
            </div>
          </div>
        )}

        {/* Entries List */}
        {entries.length === 0 ? (
          <div className="py-8 text-center">
            <Clock className="h-10 w-10 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">No attendance recorded</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
              {isToday ? "Punch in to start your day" : "No entries found for this date"}
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {visibleEntries.map((entry) => (
              <Row key={entry.id} entry={entry} dateLabel={date} />
            ))}

            {hasMore && (
              <button
                onClick={() => setShowAll(!showAll)}
                className="w-full mt-2 py-2.5 rounded-xl text-xs font-medium text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20 hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors flex items-center justify-center gap-1.5"
              >
                {showAll ? "Show Less" : `See ${entries.length - INITIAL_COUNT} More`}
              </button>
            )}
          </div>
        )}

        {/* Edit notice for older dates */}
        {!isEditable && entries.length > 0 && (
          <p className="text-[10px] text-gray-400 text-center mt-4 italic">
            Entries older than yesterday cannot be edited
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* ── Header + Tabs ── */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Attendance</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Record your daily check-in & check-out. Edit or delete today's and yesterday's entries below.
        </p>
      </div>

      {/* My Attendance Content */}
      <>

      {/* ── Warning Banners ── */}
      {dateWarnings.map((w, i) => (
        <div key={i} className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/20 px-5 py-3">
          <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
          <p className="text-sm text-amber-700 dark:text-amber-300">{w}</p>
        </div>
      ))}

      {/* ══════════════════════════════════════════════ */}
      {/* MARK ATTENDANCE — Super Compact                 */}
      {/* ══════════════════════════════════════════════ */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-4">
          {/* Today/Yesterday Toggle */}
          <div className="flex bg-gray-100 dark:bg-dark-800 rounded-lg p-0.5">
            <button onClick={() => setRecordingFor("today")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${recordingFor === "today" ? "bg-white dark:bg-dark-700 text-primary-600 shadow-sm" : "text-gray-500"}`}>
              Today
            </button>
            <button onClick={() => setRecordingFor("yesterday")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${recordingFor === "yesterday" ? "bg-white dark:bg-dark-700 text-primary-600 shadow-sm" : "text-gray-500"}`}>
              Yesterday
            </button>
          </div>

          {/* Time */}
          {recordingFor === "today" ? (
            <span className="text-xl font-bold text-gray-900 dark:text-white font-mono">{nowTime()}</span>
          ) : (
            <input type="time" value={yesterdayTime} onChange={(e) => setYesterdayTime(e.target.value)}
              className="px-2 py-1 text-sm font-bold font-mono border rounded-lg bg-white dark:bg-dark-800 text-gray-900 dark:text-white border-gray-300 dark:border-dark-600 focus:outline-none focus:ring-2 focus:ring-primary-500/30 w-28" />
          )}

          {/* Punch Button */}
          <button
            onClick={handlePunch}
            disabled={recordingFor === "yesterday" && !yesterdayTime}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-all
              ${recordingFor === "yesterday" && !yesterdayTime ? "opacity-50 cursor-not-allowed" : "active:scale-95"}
              ${nextAction === "in"
                ? "bg-emerald-500 text-white hover:bg-emerald-600"
                : "bg-rose-500 text-white hover:bg-rose-600"
              }
            `}
          >
            {nextAction === "in" ? <ArrowDownCircle className="h-4 w-4" /> : <ArrowUpCircle className="h-4 w-4" />}
            {nextAction === "in" ? "Check In" : "Check Out"}
          </button>

          {/* WFH Toggle */}
          <button
            onClick={() => setWfh(!wfh)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
              wfh ? "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300" : "bg-gray-100 text-gray-600 dark:bg-dark-700 dark:text-gray-400"
            }`}
          >
            <Home className="h-3.5 w-3.5" />
            WFH
            <span className={`w-2 h-2 rounded-full ${wfh ? "bg-sky-500" : "bg-gray-400"}`} />
          </button>

          {/* Inline Summary Stats */}
          {activeSummary.entries.length > 0 && (
            <div className="flex items-center gap-3 ml-auto text-xs">
              <span className="text-gray-400">|</span>
              <span className="text-emerald-600 font-mono font-semibold">IN {activeSummary.firstIn || "—"}</span>
              <span className="text-rose-600 font-mono font-semibold">OUT {activeSummary.lastOut || "—"}</span>
              <span className="px-2 py-0.5 rounded bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 font-bold">
                {activeSummary.totalHours > 0 ? `${activeSummary.totalHours.toFixed(1)}h` : "0h"}
              </span>
            </div>
          )}
        </div>
      </Card>

      {/* ── Stats Row ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Today's Hours" value={todaySummary.totalHours > 0 ? `${todaySummary.totalHours.toFixed(1)}h` : "—"} icon={<Clock className="h-5 w-5 text-primary-500" />} color="blue" />
        <StatCard label="Status" value={todaySummary.status === "absent" && todayEntries.length === 0 ? "Not Marked" : todaySummary.status.replace(/_/g, " ").toUpperCase()} icon={<Calendar className="h-5 w-5 text-teal-500" />} color="green" />
        <StatCard label="Today's Punches" value={String(todayEntries.length)} icon={<ArrowDownCircle className="h-5 w-5 text-sky-500" />} color="purple" />
        <StatCard label="Yesterday's Hours" value={yesterdaySummary.totalHours > 0 ? `${yesterdaySummary.totalHours.toFixed(1)}h` : "—"} icon={<Clock className="h-5 w-5 text-amber-500" />} color="orange" />
      </div>

      {/* ══════════════════════════════════════════════════ */}
      {/* ATTENDANCE CALENDAR + HISTORY                     */}
      {/* ══════════════════════════════════════════════════ */}
      <Card className="p-0 overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Attendance History
          </h3>
          <p className="text-indigo-100 text-sm mt-0.5">
            Select a date to view your attendance records
          </p>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Mini Calendar */}
            <div className="lg:col-span-5">
              <MiniCalendar
                selectedDate={selectedCalDate}
                onDateSelect={setSelectedCalDate}
                maxDate={todayStr}
                highlightedDates={(() => {
                  const map = new Map<string, { color: string; label?: string }>();
                  // Get month summaries to highlight days with attendance
                  const summaries = store.getMonthSummaries(empId);
                  summaries.forEach((s) => {
                    if (s.totalHours > 0) {
                      const color = s.totalHours >= 8 ? "#34d399" : s.totalHours >= 4 ? "#fbbf24" : "#f87171";
                      map.set(s.date, { color, label: `${s.totalHours.toFixed(1)}h worked` });
                    }
                  });
                  return map;
                })()}
              />

              {/* Legend */}
              <div className="mt-4 flex flex-wrap gap-3 text-xs text-gray-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  8+ hours
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  4-8 hours
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
                  &lt;4 hours
                </span>
              </div>
            </div>

            {/* Selected Date Details */}
            <div className="lg:col-span-7">
              <SelectedDateView
                date={selectedCalDate}
                todayStr={todayStr}
                yesterdayStr={yesterdayStr}
                empId={empId}
                EntryRow={EntryRow}
              />
            </div>
          </div>
        </div>
      </Card>

      {/* ── Bar Chart ── */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-emerald-500" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Working Hours</h3>
          </div>
          <div className="flex bg-gray-100 dark:bg-dark-800 rounded-lg p-0.5">
            {(["day", "week", "month"] as ChartView[]).map((v) => (
              <button key={v} onClick={() => setChartView(v)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${chartView === v ? "bg-white dark:bg-dark-700 text-primary-600 shadow-sm" : "text-gray-500 hover:text-gray-700 dark:text-gray-400"}`}>
                {v.charAt(0).toUpperCase() + v.slice(1)}
              </button>
            ))}
          </div>
        </div>
        <div className="h-64">
          {chartView === "day" && todayEntries.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-gray-500">No entries recorded today</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barCategoryGap="20%">
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#94a3b8" }} />
                <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} domain={[0, 12]} unit="h" />
                <Tooltip cursor={{ fill: "transparent" }} content={({ active, payload }) => {
                  if (!active || !payload || !payload.length) return null;
                  const hours = payload[0].value as number;
                  if (hours === 0) return null;
                  const totalMinutes = Math.round(hours * 60);
                  const h = Math.floor(totalMinutes / 60);
                  const m = totalMinutes % 60;
                  let display: string;
                  if (h === 0) display = `${m} minute${m !== 1 ? "s" : ""}`;
                  else if (m === 0) display = `${h} hour${h !== 1 ? "s" : ""}`;
                  else display = `${h} hour${h !== 1 ? "s" : ""} ${m} minute${m !== 1 ? "s" : ""}`;
                  return (
                    <div className="bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-600 rounded-lg shadow-lg px-3 py-2">
                      <p className="text-xs text-gray-500 dark:text-gray-400">{payload[0].payload?.name}</p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">{display}</p>
                    </div>
                  );
                }} />
                <Bar dataKey="hours" radius={[6, 6, 0, 0]} maxBarSize={40}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={
                      entry.status === "weekend" || entry.status === "holiday" ? "#e2e8f0"
                        : entry.status === "wfh" ? "#38bdf8"
                        : entry.status === "absent" ? "#fca5a5"
                        : entry.hours >= 8 ? "#34d399"
                        : entry.hours >= 4 ? "#fbbf24" : "#f87171"
                    } />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
        <div className="flex flex-wrap gap-4 mt-4 text-xs text-gray-500">
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-emerald-400" /> 8+ hrs</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-amber-400" /> 4-8 hrs</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-red-400" /> &lt;4 hrs</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-sky-400" /> WFH</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-gray-200" /> Weekend</span>
        </div>
      </Card>

      {/* ── Edit Modal ── */}
      <Modal isOpen={editModal} onClose={() => setEditModal(false)} title="Edit Attendance Entry" size="md">
        {editEntry && (
          <div className="space-y-5">
            <div className="rounded-xl bg-gray-50 dark:bg-dark-800 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">Date</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white font-mono">{editEntry.date}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">Type</span>
                <Badge variant={editEntry.type === "in" ? "success" : "danger"}>{editEntry.type.toUpperCase()}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">Original Time</span>
                <span className="text-sm font-mono text-gray-600 dark:text-gray-400">{editEntry.time}</span>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">New Time</label>
              <input type="time" value={editTime} onChange={(e) => setEditTime(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border rounded-lg bg-white dark:bg-dark-800 text-gray-900 dark:text-white border-gray-300 dark:border-dark-600 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 font-mono" />
            </div>
            <button type="button" onClick={() => setEditWfh(!editWfh)}
              className={`w-full flex items-center gap-3 rounded-lg border px-4 py-3 transition-all ${editWfh ? "border-sky-300 bg-sky-50 dark:border-sky-700 dark:bg-sky-900/20" : "border-gray-200 bg-gray-50 dark:border-dark-700 dark:bg-dark-800"}`}>
              <Home className={`h-4 w-4 ${editWfh ? "text-sky-600" : "text-gray-400"}`} />
              <span className={`text-sm font-medium flex-1 text-left ${editWfh ? "text-sky-800 dark:text-sky-200" : "text-gray-700 dark:text-gray-300"}`}>Working from Home</span>
              <div className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors duration-200 ${editWfh ? "bg-sky-500" : "bg-gray-300 dark:bg-dark-600"}`}>
                <span className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transform transition-transform duration-200 mt-0.5 ${editWfh ? "translate-x-[18px]" : "translate-x-0.5"}`} />
              </div>
            </button>
            <div className="flex justify-end gap-3 pt-2 border-t border-gray-100 dark:border-dark-700">
              <Button variant="secondary" onClick={() => setEditModal(false)}>Cancel</Button>
              <Button onClick={saveEdit}>Save Changes</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* ── Warning Dialog ── */}
      <Dialog isOpen={showWarningDialog} onClose={() => { setShowWarningDialog(false); setPendingAction(null); }}
        onConfirm={confirmWarningPunch} title="Weekend / Holiday Warning"
        message={`${warningMessages.join(" ")} Are you sure you want to record attendance?`}
        confirmText="Yes, Record" cancelText="Cancel" type="warning" />

      {/* ── Delete Dialog ── */}
      <Dialog isOpen={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} onConfirm={confirmDelete}
        title="Delete Entry" message={`Delete ${deleteTarget?.type.toUpperCase()} at ${deleteTarget?.time}? This cannot be undone.`}
        confirmText="Delete" type="danger" />

    </>
    </div>
  );
};

// ── Stat Card ──
const StatCard: FC<{ label: string; value: string; icon: React.ReactNode; color: "blue" | "green" | "purple" | "orange" }> = ({ label, value, icon, color }) => {
  const bgMap = { blue: "stat-blue", green: "stat-green", purple: "stat-purple", orange: "stat-orange" };
  return (
    <Card className={`p-4 ${bgMap[color]}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{label}</p>
          <p className="mt-1 text-xl font-bold text-gray-900 dark:text-white">{value}</p>
        </div>
        <div className="rounded-lg bg-white/60 dark:bg-dark-700/60 p-2.5">{icon}</div>
      </div>
    </Card>
  );
};

export default Attendance;
