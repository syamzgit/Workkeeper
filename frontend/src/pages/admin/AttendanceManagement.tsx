import { FC, useMemo, useState, useCallback, memo } from "react";
import { Card, Badge, Button, Modal, Dialog } from "@/components/UI";
import { SearchableSelect } from "@/components/SearchableSelect";
import { AccessGuard } from "@/components/AccessGuard";
import { EmployeeDetailModal } from "@/components/EmployeeDetailModal";
import { useEmployeeStore } from "@/store/employeeStore";
import { useAttendanceStore, today, nowTime, type AttendanceEntry } from "@/store/attendanceStore";
import { useNotificationStore } from "@/store/notificationStore";
import { DEFAULT_PAGE_SIZE } from "@/constants/statusLabels";
import { User } from "@/types";
import {
  Edit2, Users, Search, ArrowDownCircle, ArrowUpCircle, Home,
  Plus, Trash2, UserCheck, AlertCircle, Calendar, Clock, UserX,
} from "lucide-react";
import { useLeaveStore } from "@/store/leaveStore";
import { DEPARTMENTS } from "@/constants/rbac";

// ── Memoized Employee Card ──
const EmployeeCard = memo<{
  employee: { id: string; name: string; employeeId: string; department: string; avatar?: string };
  summary: { firstIn: string | null; lastOut: string | null; totalHours: number; isWfh: boolean; entries: unknown[] };
  entries: AttendanceEntry[];
  onEdit: (entry: AttendanceEntry) => void;
  onDelete: (entry: AttendanceEntry) => void;
  onEmployeeClick?: (employeeId: string) => void;
  isEditableDate: (date: string) => boolean;
}>(({ employee, summary, entries, onEdit, onDelete, onEmployeeClick, isEditableDate }) => (
  <Card className="p-5">
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-3">
        {employee.avatar ? (
          <img src={employee.avatar} alt={employee.name} className="h-10 w-10 rounded-xl object-cover" />
        ) : (
          <div className="h-10 w-10 rounded-xl bg-primary-100 dark:bg-primary-900/50 flex items-center justify-center text-sm font-bold text-primary-700 dark:text-primary-300">
            {employee.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
          </div>
        )}
        <div>
          <p
            onClick={() => onEmployeeClick?.(employee.employeeId)}
            className="font-semibold text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 hover:underline cursor-pointer"
          >
            {employee.name}
          </p>
          <p className="text-xs text-gray-500">{employee.employeeId} &middot; {employee.department}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        {summary.entries.length > 0 ? (
          <>
            <div className="text-right text-xs text-gray-500">
              <p>IN: <span className="font-semibold text-teal-600">{summary.firstIn || "--"}</span></p>
              <p>OUT: <span className="font-semibold text-rose-600">{summary.lastOut || "--"}</span></p>
            </div>
            <Badge variant={summary.isWfh ? "info" : "success"} dot>
              {summary.isWfh ? "WFH" : "Present"} &middot; {summary.totalHours.toFixed(1)}h
            </Badge>
          </>
        ) : (
          <Badge variant="danger">Not Marked</Badge>
        )}
      </div>
    </div>

    {entries.length > 0 && (
      <div className="border-t border-gray-100 dark:border-dark-700 pt-3">
        <div className="flex flex-wrap gap-2">
          {entries.map((entry) => (
            <div key={entry.id} className="flex items-center gap-2 rounded-lg border border-gray-200 dark:border-dark-700 px-3 py-2 text-xs">
              {entry.type === "in" ? (
                <ArrowDownCircle className="h-3.5 w-3.5 text-teal-500" />
              ) : (
                <ArrowUpCircle className="h-3.5 w-3.5 text-rose-500" />
              )}
              <span className="font-mono font-medium">{entry.time}</span>
              <Badge variant={entry.source === "biometric" ? "info" : "neutral"} size="sm">{entry.source}</Badge>
              {entry.workingFromHome && <Home className="h-3.5 w-3.5 text-sky-500" />}
              {entry.source !== "biometric" && isEditableDate(entry.date) && (
                <>
                  <button onClick={() => onEdit(entry)} className="text-teal-600 hover:text-teal-700">
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => onDelete(entry)} className="text-rose-500 hover:text-rose-700">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </>
              )}
              {entry.source === "biometric" && (
                <span className="text-gray-400 text-[10px]">Locked</span>
              )}
              {entry.source !== "biometric" && !isEditableDate(entry.date) && (
                <span className="text-gray-400 text-[10px]">Past</span>
              )}
            </div>
          ))}
        </div>
      </div>
    )}
  </Card>
));
EmployeeCard.displayName = "EmployeeCard";

const AttendanceManagementContent: FC = () => {
  const employees = useEmployeeStore((s) => s.employees);
  const attStore = useAttendanceStore();
  const leaveStore = useLeaveStore();
  const { addNotification } = useNotificationStore();
  const todayStr = today();

  // Calculate yesterday's date
  const yesterdayStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toISOString().split("T")[0];
  }, []);

  // Check if a date is editable (today or yesterday only)
  const isEditableDate = useCallback((date: string) => {
    return date === todayStr || date === yesterdayStr;
  }, [todayStr, yesterdayStr]);

  // Today's employee summaries for live table
  const todayEmployeeSummaries = useMemo(() =>
    employees.filter((e) => e.role !== "admin").map((e) => ({
      employee: e,
      summary: attStore.getDailySummary(e.employeeId, todayStr),
    })),
  [employees, attStore, todayStr]);

  // Today's counts for live stats
  const todayCounts = useMemo(() => {
    const c = { present: 0, wfh: 0, absent: 0, checkedOut: 0, total: todayEmployeeSummaries.length };
    todayEmployeeSummaries.forEach(({ summary }) => {
      if (summary.isWfh) c.wfh++;
      else if (summary.entries.length > 0) c.present++;
      else c.absent++;
      if (summary.lastOut) c.checkedOut++;
    });
    return c;
  }, [todayEmployeeSummaries]);

  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [deptFilter, setDeptFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // Leaves for selected date (for status detection)
  const allLeaves = leaveStore.getAllLeaves();
  const todaysLeaves = useMemo(() =>
    allLeaves.filter((l) => l.status === "approved" && l.startDate <= selectedDate && l.endDate >= selectedDate),
  [allLeaves, selectedDate]);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = DEFAULT_PAGE_SIZE;

  // Edit state
  const [editEntry, setEditEntry] = useState<AttendanceEntry | null>(null);
  const [editTime, setEditTime] = useState("");
  const [showEditModal, setShowEditModal] = useState(false);

  // Add state
  const [showAddModal, setShowAddModal] = useState(false);
  const [addEmployeeId, setAddEmployeeId] = useState("");
  const [addType, setAddType] = useState<"in" | "out">("in");
  const [addTime, setAddTime] = useState(nowTime());
  const [addWfh, setAddWfh] = useState(false);
  const [addDate, setAddDate] = useState(todayStr);

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState<AttendanceEntry | null>(null);

  // Employee detail modal state
  const [selectedEmployee, setSelectedEmployee] = useState<User | null>(null);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);

  const departments = DEPARTMENTS;
  const nonAdminEmployees = useMemo(() => employees.filter((e) => e.role !== "admin"), [employees]);

  // Build summaries for all employees on selected date
  const employeeSummaries = useMemo(() => {
    return nonAdminEmployees
      .filter((e) => {
        if (search) {
          const term = search.toLowerCase();
          if (!e.name.toLowerCase().includes(term) && !e.employeeId.toLowerCase().includes(term)) return false;
        }
        if (deptFilter && e.department !== deptFilter) return false;
        return true;
      })
      .map((e) => ({
        employee: e,
        summary: attStore.getDailySummary(e.employeeId, selectedDate),
        entries: attStore.getEntriesForDate(e.employeeId, selectedDate),
      }))
      .filter(({ summary }) => {
        if (!statusFilter) return true;
        if (statusFilter === "present") return summary.entries.length > 0 && !summary.isWfh;
        if (statusFilter === "wfh") return summary.isWfh;
        if (statusFilter === "absent") return summary.entries.length === 0;
        return true;
      });
  }, [nonAdminEmployees, attStore, selectedDate, search, deptFilter, statusFilter]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(employeeSummaries.length / pageSize));


  // Auto-correct page if out of bounds
  useMemo(() => {
    if (currentPage > totalPages && totalPages > 0) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  // Counts
  const counts = useMemo(() => {
    const all = nonAdminEmployees.map((e) => attStore.getDailySummary(e.employeeId, selectedDate));
    return {
      total: all.length,
      present: all.filter((s) => s.entries.length > 0 && !s.isWfh).length,
      wfh: all.filter((s) => s.isWfh).length,
      absent: all.filter((s) => s.entries.length === 0).length,
    };
  }, [nonAdminEmployees, attStore, selectedDate]);

  // ── Handlers ──
  const handleEdit = useCallback((entry: AttendanceEntry) => {
    if (!isEditableDate(entry.date)) {
      addNotification({
        title: "Cannot Edit",
        message: "Attendance entries can only be edited for today or yesterday.",
        type: "error",
      });
      return;
    }
    setEditEntry(entry);
    setEditTime(entry.time);
    setShowEditModal(true);
  }, [isEditableDate, addNotification]);

  const handleDelete = useCallback((entry: AttendanceEntry) => {
    if (!isEditableDate(entry.date)) {
      addNotification({
        title: "Cannot Delete",
        message: "Attendance entries can only be deleted for today or yesterday.",
        type: "error",
      });
      return;
    }
    setDeleteTarget(entry);
  }, [isEditableDate, addNotification]);

  const handleAdminEdit = useCallback(() => {
    if (!editEntry) return;
    attStore.adminEditEntry(editEntry.id, { time: editTime }, "Admin");
    addNotification({
      title: "Attendance Updated by HR",
      message: `Admin modified ${editEntry.employeeName}'s ${editEntry.type.toUpperCase()} entry on ${editEntry.date} to ${editTime}.`,
      type: "info",
    });
    setShowEditModal(false);
    setEditEntry(null);
  }, [editEntry, editTime, attStore, addNotification]);

  const handleAdminAdd = useCallback(() => {
    if (!addEmployeeId) return;
    const emp = employees.find((e) => e.employeeId === addEmployeeId);
    if (!emp) return;

    attStore.adminAddEntry({
      employeeId: addEmployeeId,
      employeeName: emp.name,
      date: addDate,
      type: addType,
      time: addTime,
      source: "manual",
      workingFromHome: addWfh,
    });

    addNotification({
      title: "Attendance Added by HR",
      message: `Admin recorded ${addType.toUpperCase()} at ${addTime} for ${emp.name} on ${addDate}.`,
      type: "info",
    });
    setShowAddModal(false);
    setAddEmployeeId("");
    setAddType("in");
    setAddTime(nowTime());
    setAddWfh(false);
    setAddDate(todayStr);
  }, [addEmployeeId, addDate, addType, addTime, addWfh, employees, attStore, addNotification, todayStr]);

  const handleAdminDelete = useCallback(() => {
    if (!deleteTarget) return;
    attStore.deleteEntry(deleteTarget.id);
    addNotification({
      title: "Attendance Deleted by HR",
      message: `Admin deleted ${deleteTarget.employeeName}'s ${deleteTarget.type.toUpperCase()} entry at ${deleteTarget.time} on ${deleteTarget.date}.`,
      type: "info",
    });
    setDeleteTarget(null);
  }, [deleteTarget, attStore, addNotification]);

  const handleSearchChange = useCallback((val: string) => { setSearch(val); setCurrentPage(1); }, []);
  const handleDeptChange = useCallback((val: string) => { setDeptFilter(val); setCurrentPage(1); }, []);
  const handleStatusChange = useCallback((val: string) => { setStatusFilter(val); setCurrentPage(1); }, []);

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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Attendance Management</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">View, add and manage employee attendance records</p>
        </div>
        <Button onClick={() => { setAddTime(nowTime()); setShowAddModal(true); }}>
          <Plus className="h-4 w-4 mr-2" />
          Add Entry
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-4 stat-indigo">
          <div className="flex items-center justify-between">
            <div><p className="text-xs text-gray-500">Total</p><p className="text-xl font-bold text-gray-900 dark:text-white mt-0.5">{counts.total}</p></div>
            <Users className="h-5 w-5 text-slate-500" />
          </div>
        </Card>
        <Card className="p-4 stat-green">
          <div className="flex items-center justify-between">
            <div><p className="text-xs text-gray-500">Present</p><p className="text-xl font-bold text-gray-900 dark:text-white mt-0.5">{counts.present}</p></div>
            <UserCheck className="h-5 w-5 text-teal-500" />
          </div>
        </Card>
        <Card className="p-4 stat-blue">
          <div className="flex items-center justify-between">
            <div><p className="text-xs text-gray-500">WFH</p><p className="text-xl font-bold text-gray-900 dark:text-white mt-0.5">{counts.wfh}</p></div>
            <Home className="h-5 w-5 text-sky-500" />
          </div>
        </Card>
        <Card className="p-4 stat-red">
          <div className="flex items-center justify-between">
            <div><p className="text-xs text-gray-500">Not Marked</p><p className="text-xl font-bold text-gray-900 dark:text-white mt-0.5">{counts.absent}</p></div>
            <AlertCircle className="h-5 w-5 text-rose-500" />
          </div>
        </Card>
      </div>

      {/* ── Today's Live Attendance Table ── */}
      <Card className="p-0 overflow-hidden">
        <div className="bg-gradient-to-r from-teal-600 to-emerald-600 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Today's Live Attendance
              </h3>
              <p className="text-teal-100 text-sm mt-0.5">Real-time employee check-in and check-out times</p>
            </div>
          </div>
        </div>

        <div className="p-6">
          {/* Filters for Live Table */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                placeholder="Search name or ID..."
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500/30"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => { setSelectedDate(e.target.value); setCurrentPage(1); }}
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500/30"
              />
            </div>
            <SearchableSelect
              value={deptFilter}
              onChange={handleDeptChange}
              placeholder="All Departments"
              allowCustom={false}
              options={[
                { value: "", label: "All Departments" },
                ...departments.map((d) => ({ value: d, label: d })),
              ]}
            />
            <SearchableSelect
              value={statusFilter}
              onChange={handleStatusChange}
              placeholder="All Status"
              allowCustom={false}
              options={[
                { value: "", label: "All Status" },
                { value: "present", label: "Present (Office)" },
                { value: "wfh", label: "Present (WFH)" },
                { value: "absent", label: "Not Marked" },
              ]}
            />
          </div>

          {/* Live Attendance Table */}
          <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-dark-700">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-dark-700/50">
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Employee</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Department</th>
                  <th className="text-center py-3 px-4 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="text-center py-3 px-4 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">First IN</th>
                  <th className="text-center py-3 px-4 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Last OUT</th>
                  <th className="text-center py-3 px-4 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Total Hours</th>
                  <th className="text-center py-3 px-4 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Punches</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-dark-700">
                {employeeSummaries.slice(0, 10).map(({ employee, summary }) => {
                  const isOnLeave = todaysLeaves.some(l => l.employeeId === employee.employeeId);
                  let status: "present" | "wfh" | "leave" | "absent" = "absent";
                  if (isOnLeave) status = "leave";
                  else if (summary.isWfh) status = "wfh";
                  else if (summary.entries.length > 0) status = "present";

                  const statusConfig = {
                    present: { label: "In Office", variant: "success" as const },
                    wfh: { label: "WFH", variant: "info" as const },
                    leave: { label: "On Leave", variant: "warning" as const },
                    absent: { label: "Not Marked", variant: "neutral" as const },
                  };

                  return (
                    <tr
                      key={employee.id}
                      onClick={() => handleEmployeeClick(employee.employeeId)}
                      className="hover:bg-gray-50 dark:hover:bg-dark-700/50 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary-400 to-teal-500 flex items-center justify-center text-[11px] font-bold text-white shrink-0">
                            {employee.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400">{employee.name}</p>
                            <p className="text-[11px] text-gray-500">{employee.designation}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-gray-600 dark:text-gray-400">{employee.department}</td>
                      <td className="py-3 px-4 text-center">
                        <Badge variant={statusConfig[status].variant} size="sm" dot>
                          {statusConfig[status].label}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-center">
                        {summary.firstIn ? (
                          <span className="font-mono font-semibold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/30 px-2 py-1 rounded">
                            {summary.firstIn}
                          </span>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {summary.lastOut ? (
                          <span className="font-mono font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-900/30 px-2 py-1 rounded">
                            {summary.lastOut}
                          </span>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`font-semibold ${
                          summary.totalHours >= 8 ? "text-teal-600" :
                          summary.totalHours >= 4 ? "text-amber-600" :
                          summary.totalHours > 0 ? "text-rose-600" : "text-gray-400"
                        }`}>
                          {summary.totalHours > 0 ? `${summary.totalHours.toFixed(1)}h` : "—"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gray-100 dark:bg-dark-700 text-xs font-semibold text-gray-600 dark:text-gray-400">
                          {summary.entries.length}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {employeeSummaries.length > 10 && (
            <p className="mt-3 text-center text-xs text-gray-500">
              Showing 10 of {employeeSummaries.length} employees. Use the filters above to find specific records.
            </p>
          )}
        </div>
      </Card>

      {/* ── Add Entry Modal ── */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add Attendance Entry" size="lg">
        <div className="space-y-5">
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 dark:border-amber-800/50 dark:bg-amber-900/20 px-4 py-3">
            <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-700 dark:text-amber-300 space-y-1">
              <p>The employee will be notified about this attendance entry.</p>
              <p className="font-medium">Note: Entries can only be added for today or yesterday.</p>
            </div>
          </div>

          <SearchableSelect
            label="Employee *"
            value={addEmployeeId}
            onChange={setAddEmployeeId}
            placeholder="Search by name or ID..."
            allowCustom={false}
            options={nonAdminEmployees.map((e) => ({
              value: e.employeeId,
              label: e.name,
              subtitle: `${e.employeeId} · ${e.department}`,
            }))}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" /> Date *
              </label>
              <select
                value={addDate}
                onChange={(e) => setAddDate(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border rounded-lg bg-white dark:bg-dark-800 text-gray-900 dark:text-white border-gray-300 dark:border-dark-600 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 font-mono transition-colors"
              >
                <option value={todayStr}>Today ({todayStr})</option>
                <option value={yesterdayStr}>Yesterday ({yesterdayStr})</option>
              </select>
            </div>
            <SearchableSelect
              label="Type *"
              value={addType}
              onChange={(v) => setAddType(v as "in" | "out")}
              placeholder="Select type"
              allowCustom={false}
              options={[
                { value: "in", label: "IN (Check-in)" },
                { value: "out", label: "OUT (Check-out)" },
              ]}
            />
            <div>
              <label className="mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 block">Time *</label>
              <input type="time" value={addTime} onChange={(e) => setAddTime(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border rounded-lg bg-white dark:bg-dark-800 text-gray-900 dark:text-white border-gray-300 dark:border-dark-600 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 font-mono transition-colors" />
            </div>
          </div>

          <button type="button" onClick={() => setAddWfh(!addWfh)}
            className={`w-full flex items-center gap-3 rounded-xl border px-4 py-3 transition-all ${addWfh ? "border-sky-300 bg-sky-50 dark:border-sky-700 dark:bg-sky-900/20" : "border-gray-200 bg-gray-50 dark:border-dark-700 dark:bg-dark-800"}`}>
            <Home className={`h-4 w-4 ${addWfh ? "text-sky-600" : "text-gray-400"}`} />
            <span className={`text-sm font-medium flex-1 text-left ${addWfh ? "text-sky-800 dark:text-sky-200" : "text-gray-700 dark:text-gray-300"}`}>Working from Home</span>
            <div className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors duration-200 ${addWfh ? "bg-sky-500" : "bg-gray-300 dark:bg-dark-600"}`}>
              <span className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transform transition-transform duration-200 mt-0.5 ${addWfh ? "translate-x-[18px]" : "translate-x-0.5"}`} />
            </div>
          </button>

          <div className="flex justify-end gap-3 pt-3 border-t border-gray-100 dark:border-dark-700">
            <Button variant="secondary" onClick={() => setShowAddModal(false)}>Cancel</Button>
            <Button onClick={handleAdminAdd} disabled={!addEmployeeId}>
              <Plus className="h-4 w-4 mr-1.5" /> Add Entry
            </Button>
          </div>
        </div>
      </Modal>

      {/* ── Edit Modal ── */}
      <Modal isOpen={showEditModal} onClose={() => setShowEditModal(false)} title="Edit Attendance Entry (Admin)" size="sm">
        {editEntry && (
          <div className="space-y-4">
            <div className="rounded-lg bg-gray-50 dark:bg-dark-800 p-3 text-sm">
              <p className="text-gray-600 dark:text-gray-400">
                Employee: <span className="font-medium">{editEntry.employeeName}</span> &middot; {editEntry.date} &middot; {editEntry.type.toUpperCase()}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Time</label>
              <input type="time" value={editTime} onChange={(e) => setEditTime(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border rounded-lg bg-white dark:bg-dark-800 text-gray-900 dark:text-white border-gray-300 dark:border-dark-600 focus:outline-none focus:ring-2 focus:ring-primary-500/30 font-mono" />
            </div>
            <p className="text-xs text-amber-600 bg-amber-50 dark:bg-amber-900/20 rounded-lg px-3 py-2">
              This change will be recorded in the audit log and the employee will be notified.
            </p>
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setShowEditModal(false)}>Cancel</Button>
              <Button onClick={handleAdminEdit}>Save Changes</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* ── Delete Dialog ── */}
      <Dialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleAdminDelete}
        title="Delete Attendance Entry"
        message={`Delete ${deleteTarget?.employeeName}'s ${deleteTarget?.type.toUpperCase()} entry at ${deleteTarget?.time}? The employee will be notified.`}
        confirmText="Delete"
        type="danger"
      />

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

const AttendanceManagement: FC = () => (
  <AccessGuard roles={["admin"]} fallback="redirect">
    <AttendanceManagementContent />
  </AccessGuard>
);

export default AttendanceManagement;
