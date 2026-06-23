import { FC, useMemo, useState } from "react";
import { Card, Badge, MiniCalendar } from "@/components/UI";
import { useTeamAccess } from "@/hooks/useTeamAccess";
import { useAttendanceStore, today } from "@/store/attendanceStore";
import { User } from "@/types";
import {
  Users, Search, Clock, Home, Briefcase, Calendar, ChevronDown,
} from "lucide-react";
import { EmployeeDetailModal } from "@/components/EmployeeDetailModal";

const Team: FC = () => {
  const { hasTeamAccess, directReports } = useTeamAccess();
  const store = useAttendanceStore();

  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState(today());
  const [statusFilter, setStatusFilter] = useState<"all" | "present" | "wfh" | "absent">("all");
  const [showCalendar, setShowCalendar] = useState(false);
  const [viewingEmployee, setViewingEmployee] = useState<User | null>(null);

  const todayStr = today();
  const isToday = selectedDate === todayStr;
  const dateLabel = isToday ? "Today" : new Date(selectedDate + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  // Compute attendance status for each direct report
  const teamData = useMemo(
    () =>
      directReports.map((e) => {
        const summary = store.getDailySummary(e.employeeId, selectedDate);
        let status: "present" | "wfh" | "absent" = "absent";
        if (summary.isWfh) status = "wfh";
        else if (summary.entries.length > 0) status = "present";
        return { employee: e, summary, status };
      }),
    [directReports, store, selectedDate],
  );

  const counts = useMemo(() => {
    const c = { present: 0, wfh: 0, absent: 0 };
    teamData.forEach(({ status }) => c[status]++);
    return c;
  }, [teamData]);

  const filtered = useMemo(() => {
    return teamData.filter(({ employee, status }) => {
      const matchesSearch = search === "" ||
        employee.name.toLowerCase().includes(search.toLowerCase()) ||
        employee.employeeId.toLowerCase().includes(search.toLowerCase()) ||
        employee.designation?.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === "all" || status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [teamData, search, statusFilter]);

  if (!hasTeamAccess) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Users className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">No team members</p>
          <p className="text-sm text-gray-400 mt-1">You don't have anyone reporting to you.</p>
        </div>
      </div>
    );
  }

  const statusBadge = (s: "present" | "wfh" | "absent") => {
    if (s === "present") return <Badge variant="success" dot size="sm">In Office</Badge>;
    if (s === "wfh") return <Badge variant="info" dot size="sm">WFH</Badge>;
    return <Badge variant="neutral" size="sm">Not Marked</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Team</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {directReports.length} team member{directReports.length !== 1 ? "s" : ""} under your reporting
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-4">
        <button
          onClick={() => setStatusFilter(statusFilter === "present" ? "all" : "present")}
          className={`p-4 rounded-xl border-2 transition-all ${
            statusFilter === "present"
              ? "border-teal-500 bg-teal-50 dark:bg-teal-900/30"
              : "border-teal-100 dark:border-teal-900/50 bg-gradient-to-br from-teal-50 to-white dark:from-teal-950/30 dark:to-dark-800 hover:border-teal-200"
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="text-left">
              <p className="text-xs font-medium text-teal-600 dark:text-teal-400">In Office</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{counts.present}</p>
              <p className="text-xs text-gray-500 mt-0.5">employees</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-teal-100 dark:bg-teal-900/50 flex items-center justify-center">
              <Briefcase className="h-6 w-6 text-teal-600" />
            </div>
          </div>
        </button>

        <button
          onClick={() => setStatusFilter(statusFilter === "wfh" ? "all" : "wfh")}
          className={`p-4 rounded-xl border-2 transition-all ${
            statusFilter === "wfh"
              ? "border-sky-500 bg-sky-50 dark:bg-sky-900/30"
              : "border-sky-100 dark:border-sky-900/50 bg-gradient-to-br from-sky-50 to-white dark:from-sky-950/30 dark:to-dark-800 hover:border-sky-200"
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="text-left">
              <p className="text-xs font-medium text-sky-600 dark:text-sky-400">WFH</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{counts.wfh}</p>
              <p className="text-xs text-gray-500 mt-0.5">employees</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-sky-100 dark:bg-sky-900/50 flex items-center justify-center">
              <Home className="h-6 w-6 text-sky-600" />
            </div>
          </div>
        </button>

        <button
          onClick={() => setStatusFilter(statusFilter === "absent" ? "all" : "absent")}
          className={`p-4 rounded-xl border-2 transition-all ${
            statusFilter === "absent"
              ? "border-rose-500 bg-rose-50 dark:bg-rose-900/30"
              : "border-rose-100 dark:border-rose-900/50 bg-gradient-to-br from-rose-50 to-white dark:from-rose-950/30 dark:to-dark-800 hover:border-rose-200"
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="text-left">
              <p className="text-xs font-medium text-rose-600 dark:text-rose-400">Not Marked</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{counts.absent}</p>
              <p className="text-xs text-gray-500 mt-0.5">employees</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-rose-100 dark:bg-rose-900/50 flex items-center justify-center">
              <Clock className="h-6 w-6 text-rose-600" />
            </div>
          </div>
        </button>
      </div>

      {/* Team Attendance Table */}
      <Card className="p-0 overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Users className="h-5 w-5" />
            Team Attendance — {dateLabel}
          </h3>
          <p className="text-indigo-100 text-sm mt-0.5">
            Click on stats cards to filter • Click employee row to view profile
          </p>
        </div>

        <div className="p-6">
          {/* Search, Calendar & Filter Bar */}
          <div className="flex flex-col sm:flex-row gap-3 mb-5">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, ID, or designation..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm border rounded-xl bg-white dark:bg-dark-800 text-gray-900 dark:text-white border-gray-200 dark:border-dark-600 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 placeholder-gray-400"
              />
            </div>

            {/* Calendar Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowCalendar(!showCalendar)}
                className={`inline-flex items-center gap-2 px-3 py-2.5 text-sm font-medium border rounded-lg transition-all duration-200 ${
                  showCalendar
                    ? "bg-primary-50 dark:bg-primary-900/30 border-primary-400 dark:border-primary-600 text-primary-700 dark:text-primary-300 ring-2 ring-primary-500/20"
                    : "bg-white dark:bg-dark-800 border-gray-200 dark:border-dark-600 text-gray-700 dark:text-gray-300 hover:border-primary-300 dark:hover:border-primary-700 hover:bg-gray-50 dark:hover:bg-dark-700"
                }`}
              >
                <Calendar className="h-4 w-4 text-primary-500" />
                <span className="whitespace-nowrap">{dateLabel}</span>
                <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${showCalendar ? "rotate-180" : ""}`} />
              </button>

              {/* Calendar Popup */}
              {showCalendar && (
                <>
                  {/* Backdrop */}
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowCalendar(false)}
                  />
                  {/* Calendar */}
                  <div className="absolute right-0 top-full mt-1.5 z-50 bg-white dark:bg-dark-800 rounded-xl shadow-2xl border border-gray-200 dark:border-dark-600 p-3 min-w-[280px] animate-in fade-in slide-in-from-top-2 duration-200">
                    {/* Quick Actions */}
                    <div className="flex gap-2 mb-3">
                      <button
                        onClick={() => { setSelectedDate(todayStr); setShowCalendar(false); }}
                        className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                          isToday
                            ? "bg-primary-500 text-white shadow-sm"
                            : "bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-gray-400 hover:bg-primary-50 dark:hover:bg-primary-900/30 hover:text-primary-600 dark:hover:text-primary-400"
                        }`}
                      >
                        Today
                      </button>
                      <button
                        onClick={() => {
                          const yesterday = new Date();
                          yesterday.setDate(yesterday.getDate() - 1);
                          setSelectedDate(yesterday.toISOString().split("T")[0]);
                          setShowCalendar(false);
                        }}
                        className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                          selectedDate === (() => { const y = new Date(); y.setDate(y.getDate() - 1); return y.toISOString().split("T")[0]; })()
                            ? "bg-primary-500 text-white shadow-sm"
                            : "bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-gray-400 hover:bg-primary-50 dark:hover:bg-primary-900/30 hover:text-primary-600 dark:hover:text-primary-400"
                        }`}
                      >
                        Yesterday
                      </button>
                    </div>
                    <MiniCalendar
                      selectedDate={selectedDate}
                      onDateSelect={(date) => {
                        setSelectedDate(date);
                        setShowCalendar(false);
                      }}
                      maxDate={todayStr}
                      className="!p-0 !border-0 !bg-transparent"
                    />
                  </div>
                </>
              )}
            </div>

            {/* Clear Filter */}
            {statusFilter !== "all" && (
              <button
                onClick={() => setStatusFilter("all")}
                className="px-4 py-2 text-xs font-medium rounded-xl bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-dark-600 transition-colors flex items-center gap-1.5"
              >
                Clear Filter ×
              </button>
            )}
          </div>

          {/* Table */}
          <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-dark-700">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-dark-700/50">
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Employee</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="text-center py-3 px-4 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">First In</th>
                  <th className="text-center py-3 px-4 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Last Out</th>
                  <th className="text-center py-3 px-4 text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Hours</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-dark-700">
                {filtered.map(({ employee, summary, status }) => (
                  <tr
                    key={employee.id}
                    onClick={() => setViewingEmployee(employee)}
                    className="hover:bg-gray-50 dark:hover:bg-dark-700/50 transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          {employee.avatar ? (
                            <img src={employee.avatar} alt={employee.name} className="h-9 w-9 rounded-xl object-cover" />
                          ) : (
                            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary-400 to-teal-500 flex items-center justify-center text-xs font-bold text-white">
                              {employee.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                            </div>
                          )}
                          <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white dark:border-dark-800 ${
                            status === "present" ? "bg-teal-500" :
                            status === "wfh" ? "bg-sky-500" : "bg-gray-400"
                          }`} />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">{employee.name}</p>
                          <p className="text-xs text-gray-500">{employee.designation} • {employee.employeeId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">{statusBadge(status)}</td>
                    <td className="py-3 px-4 text-center">
                      <span className={`font-mono text-sm ${summary.firstIn ? "text-teal-600 font-semibold" : "text-gray-400"}`}>
                        {summary.firstIn || "—"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`font-mono text-sm ${summary.lastOut ? "text-rose-600 font-semibold" : "text-gray-400"}`}>
                        {summary.lastOut || "—"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      {summary.totalHours > 0 ? (
                        <span className={`inline-flex items-center justify-center min-w-[3rem] px-2 py-1 rounded-lg text-xs font-bold ${
                          summary.totalHours >= 8 ? "bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300" :
                          summary.totalHours >= 4 ? "bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300" :
                          "bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300"
                        }`}>
                          {summary.totalHours.toFixed(1)}h
                        </span>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filtered.length === 0 && (
              <div className="py-12 text-center">
                <Users className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                <p className="text-sm font-medium text-gray-500">No employees found</p>
                <p className="text-xs text-gray-400 mt-1">
                  {search || statusFilter !== "all" ? "Try adjusting your search or filter" : "No direct reports"}
                </p>
              </div>
            )}
          </div>

          {/* Results count */}
          {filtered.length > 0 && (
            <p className="text-xs text-gray-500 mt-3 text-right">
              Showing {filtered.length} of {teamData.length} employee{teamData.length !== 1 ? "s" : ""}
            </p>
          )}
        </div>
      </Card>

      {/* Employee Profile Modal - Manager View (limited access) */}
      <EmployeeDetailModal
        isOpen={Boolean(viewingEmployee)}
        onClose={() => setViewingEmployee(null)}
        employee={viewingEmployee}
        viewerRole="manager"
      />
    </div>
  );
};

export default Team;
