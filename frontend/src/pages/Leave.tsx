import { FC, useState, useMemo, useRef, useEffect } from "react";
import {
  Plus,
  Calendar,
  Clock,
  Undo2,
  Pencil,
  AlertTriangle,

  Info,
  UserCheck,
} from "lucide-react";
import { Badge, Button, Card, Modal, Dialog, Pagination } from "@/components/UI";
import { useAuthStore } from "@/store/authStore";
import { useLeaveStore, LEAVE_TYPE_INFO, calcDays } from "@/store/leaveStore";
import { useNotificationStore } from "@/store/notificationStore";
import { useTeamAccess } from "@/hooks/useTeamAccess";
import { Users, CheckCircle, XCircle, Filter, Search } from "lucide-react";
import type { LeaveType } from "@/types";
import type { LeaveEntry } from "@/store/leaveStore";

const Leave: FC = () => {
  const { user } = useAuthStore();
  const leaveStore = useLeaveStore();
  const { addNotification } = useNotificationStore();
  const { hasTeamAccess, directReportIds } = useTeamAccess();
  const [activeTab, setActiveTab] = useState<"my" | "team">("my");

  useEffect(() => {
    useLeaveStore.getState().loadLeaves();
  }, []);

  const empId = user?.employeeId || "";
  const empName = user?.name || "";
  const empStatus = user?.status || "permanent";
  const reportingManager = user?.reportingManager || "—";

  // Calculate org experience in years
  const orgExperienceYears = useMemo(() => {
    if (!user?.joinDate) return 0;
    const join = new Date(user.joinDate);
    return Math.floor((Date.now() - join.getTime()) / (1000 * 60 * 60 * 24 * 365.25));
  }, [user?.joinDate]);

  // ── State ──
  const [showApply, setShowApply] = useState(false);
  const [withdrawTarget, setWithdrawTarget] = useState<LeaveEntry | null>(null);
  const [withdrawReason, setWithdrawReason] = useState("");
  const [editTarget, setEditTarget] = useState<LeaveEntry | null>(null);
 

  // Form state
  const [leaveType, setLeaveType] = useState<LeaveType>("privilege");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isHalfDay, setIsHalfDay] = useState(false);
  const [halfDayPeriod, setHalfDayPeriod] = useState<"first_half" | "second_half">("first_half");
  const [reason, setReason] = useState("");
  const [copiedTo, setCopiedTo] = useState("");

  // ── Data ──
  const myLeaves = leaveStore.getEmployeeLeaves(empId);
  const balances = leaveStore.getBalances(empId, empStatus, orgExperienceYears);

  const isProbation = empStatus === "probation" || empStatus === "Trainee";

  // Accumulated PLs during probation (2 per month since join)
  const probationAccumulatedPL = useMemo(() => {
    if (!isProbation || !user?.joinDate) return 0;
    const join = new Date(user.joinDate);
    const months = Math.floor((Date.now() - join.getTime()) / (1000 * 60 * 60 * 24 * 30.44));
    return months * 2;
  }, [isProbation, user?.joinDate]);

  // Available leave types for this employee
  const availableTypes = useMemo(() => {
    return (Object.entries(LEAVE_TYPE_INFO) as [LeaveType, typeof LEAVE_TYPE_INFO[LeaveType]][]).filter(
      ([_, info]) => info.applicableTo.includes(empStatus)
    );
  }, [empStatus]);

  // Get balance for a specific type
  const getBalance = (type: LeaveType) => balances.find((b) => b.type === type);

  // ── Apply Leave ──
  const handleApply = () => {
    if (!startDate || !endDate || !reason) return;
    const days = isHalfDay ? 0.5 : calcDays(startDate, endDate);

    leaveStore.applyLeave({
      employeeId: empId,
      employeeName: empName,
      type: leaveType,
      startDate,
      endDate: isHalfDay ? startDate : endDate,
      days,
      isHalfDay,
      halfDayPeriod: isHalfDay ? halfDayPeriod : undefined,
      reason,
      copiedTo: copiedTo ? copiedTo.split(",").map((s) => s.trim()) : undefined,
    });

    addNotification({
      title: "Leave Applied",
      message: `${LEAVE_TYPE_INFO[leaveType].label} for ${days} day(s) sent to ${reportingManager} for approval.`,
      type: "success",
    });

    setShowApply(false);
    resetForm();
  };

  const resetForm = () => {
    setLeaveType("privilege");
    setStartDate("");
    setEndDate("");
    setIsHalfDay(false);
    setHalfDayPeriod("first_half");
    setReason("");
    setCopiedTo("");
    setEditTarget(null);
  };

  // ── Edit (only pending) ──
  const openEdit = (leave: LeaveEntry) => {
    setEditTarget(leave);
    setLeaveType(leave.type);
    setStartDate(leave.startDate);
    setEndDate(leave.endDate);
    setReason(leave.reason);
    setCopiedTo(leave.copiedTo?.join(", ") || "");
    setShowApply(true);
  };

  const handleUpdate = () => {
    if (!editTarget || !startDate || !endDate || !reason) return;
    const days = calcDays(startDate, endDate);
    leaveStore.updateLeave(editTarget.id, {
      type: leaveType,
      startDate,
      endDate,
      days,
      reason,
      copiedTo: copiedTo ? copiedTo.split(",").map((s) => s.trim()) : undefined,
    });
    addNotification({
      title: "Leave Updated",
      message: `${LEAVE_TYPE_INFO[leaveType].label} request updated successfully.`,
      type: "success",
    });
    setShowApply(false);
    resetForm();
  };

  // ── Withdraw ──
  const handleWithdraw = () => {
    if (!withdrawTarget) return;
    leaveStore.withdrawLeave(withdrawTarget.id, withdrawReason);
    addNotification({
      title: "Leave Withdrawn",
      message: `Your ${LEAVE_TYPE_INFO[withdrawTarget.type].label} request has been withdrawn.`,
      type: "info",
    });
    setWithdrawTarget(null);
    setWithdrawReason("");
  };

  const statusBadge = (status: string) => {
    const map: Record<string, "success" | "warning" | "danger" | "info" | "neutral"> = {
      approved: "success", pending: "warning", rejected: "danger", withdrawn: "neutral",
    };
    return <Badge variant={map[status] || "neutral"} dot>{status}</Badge>;
  };

  const days = isHalfDay ? 0.5 : (startDate && endDate ? calcDays(startDate, endDate) : 0);
  const selectedBalance = getBalance(leaveType);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Leave Management</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Apply, track and manage your leaves</p>
        </div>
        {activeTab === "my" && (
          <div className="flex items-center gap-2">
            <Button onClick={() => setShowApply(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Apply Leave
            </Button>
          </div>
        )}
      </div>

      {/* Tab Switcher — only if user has reportees */}
      {hasTeamAccess && (
        <div className="flex bg-gray-100 dark:bg-dark-800 rounded-lg p-1 max-w-sm">
          <button onClick={() => setActiveTab("my")}
            className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-all ${activeTab === "my" ? "bg-white dark:bg-dark-700 text-primary-600 shadow-sm" : "text-gray-500 hover:text-gray-700 dark:text-gray-400"}`}>
            My Leaves
          </button>
          <button onClick={() => setActiveTab("team")}
            className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-all flex items-center justify-center gap-1.5 ${activeTab === "team" ? "bg-white dark:bg-dark-700 text-primary-600 shadow-sm" : "text-gray-500 hover:text-gray-700 dark:text-gray-400"}`}>
            <Users className="h-3.5 w-3.5" /> Team Leaves
          </button>
        </div>
      )}

      {/* Team Leaves Tab */}
      {hasTeamAccess && activeTab === "team" && (
        <TeamLeaveView directReportIds={directReportIds} userName={user?.name || ""} />
      )}

      {/* My Leaves Tab */}
      {(!hasTeamAccess || activeTab === "my") && (<>

      {/* Reporting Manager Info */}
      <div className="flex items-center gap-3 rounded-xl border border-amber-100 bg-amber-50/50 dark:border-amber-800/50 dark:bg-amber-900/10 px-5 py-3">
        <UserCheck className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0" />
        <div>
          <p className="text-sm text-gray-700 dark:text-gray-300">
            Leave requests go to <span className="font-semibold text-gray-900 dark:text-white">{reportingManager}</span> for approval.
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">You can optionally copy others when applying.</p>
        </div>
      </div>

      {/* Probation Warning */}
      {isProbation && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/20 px-5 py-4">
          <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-amber-800 dark:text-amber-300">Probation Period</p>
            <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">
              Only Loss of Pay (unpaid leave) is available during probation. Your Privilege Leaves are accumulating — <span className="font-semibold">{probationAccumulatedPL} days</span> will be credited upon confirmation.
            </p>
          </div>
        </div>
      )}

      {/* Leave History */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Leave History</h3>
        {myLeaves.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-dark-700">
                  <th className="text-left py-3 px-3 font-semibold text-gray-600 dark:text-gray-400">Type</th>
                  <th className="text-left py-3 px-3 font-semibold text-gray-600 dark:text-gray-400">Period</th>
                  <th className="text-left py-3 px-3 font-semibold text-gray-600 dark:text-gray-400">Days</th>
                  <th className="text-left py-3 px-3 font-semibold text-gray-600 dark:text-gray-400">Reason</th>
                  <th className="text-left py-3 px-3 font-semibold text-gray-600 dark:text-gray-400">Status</th>
                  <th className="text-right py-3 px-3 font-semibold text-gray-600 dark:text-gray-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {myLeaves.map((leave) => (
                  <tr key={leave.id} className="border-b border-gray-100 dark:border-dark-800 hover:bg-gray-50 dark:hover:bg-dark-800/50 transition-colors">
                    <td className="py-3 px-3">
                      <Badge variant="warning">{LEAVE_TYPE_INFO[leave.type]?.label || leave.type}</Badge>
                    </td>
                    <td className="py-3 px-3 text-gray-900 dark:text-white text-xs font-mono">
                      {leave.isHalfDay ? leave.startDate : `${leave.startDate} → ${leave.endDate}`}
                      {leave.isHalfDay && (
                        <Badge variant="info" size="sm" className="ml-2">{leave.halfDayPeriod === "first_half" ? "1st Half" : "2nd Half"}</Badge>
                      )}
                    </td>
                    <td className="py-3 px-3 font-semibold text-gray-900 dark:text-white">
                      {leave.days}{leave.isHalfDay && <span className="text-xs font-normal text-amber-600 ml-1">(Half Day)</span>}
                    </td>
                    <td className="py-3 px-3 text-gray-600 dark:text-gray-400 max-w-[200px]">
                      <span className="block truncate cursor-help" title={leave.reason}>{leave.reason}</span>
                    </td>
                    <td className="py-3 px-3">
                      <div>
                        {statusBadge(leave.status)}
                        {leave.approvedBy && (
                          <p className="text-xs text-gray-400 mt-0.5">by {leave.approvedBy}</p>
                        )}
                      </div>
                    </td>
                    
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {leave.status === "pending" && (
                          <Button variant="ghost" size="sm" onClick={() => openEdit(leave)} className="text-amber-600 hover:text-amber-700">
                            <Pencil className="h-3.5 w-3.5 mr-1" />
                            Edit
                          </Button>
                        )}
                        {(leave.status === "pending" || leave.status === "approved") && (
                          <Button variant="ghost" size="sm" onClick={() => setWithdrawTarget(leave)} className="text-rose-600 hover:text-rose-700">
                            <Undo2 className="h-4 w-4 mr-1" />
                            Withdraw
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center">
            <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No leave records</p>
            <p className="text-sm text-gray-400 mt-1">Apply for leave using the button above.</p>
          </div>
        )}
      </Card>

      {/* Leave Balance Summary Table */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Calendar className="h-5 w-5 text-amber-500" /> Leave Balance Summary
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-dark-700">
                <th className="text-left py-3 px-3 font-semibold text-gray-600">Leave Type</th>
                <th className="text-center py-3 px-3 font-semibold text-gray-600">Total</th>
                <th className="text-center py-3 px-3 font-semibold text-gray-600">Used</th>
                <th className="text-center py-3 px-3 font-semibold text-gray-600">Remaining</th>
                <th className="text-center py-3 px-3 font-semibold text-gray-600">Carry Forward</th>
              </tr>
            </thead>
            <tbody>
              {balances.filter((b) => b.totalDays > 0).map((b) => (
                <tr key={b.type} className="border-b border-gray-100 dark:border-dark-800">
                  <td className="py-3 px-3 font-medium text-gray-900 dark:text-white">{b.label}</td>
                  <td className="py-3 px-3 text-center">{b.totalDays}</td>
                  <td className="py-3 px-3 text-center text-rose-600">{b.usedDays}</td>
                  <td className="py-3 px-3 text-center font-semibold text-emerald-600">{b.remainingDays}</td>
                  <td className="py-3 px-3 text-center text-amber-600">{b.carryForward}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      {/* ── Apply Leave Modal ── */}
      <Modal isOpen={showApply} onClose={() => { setShowApply(false); resetForm(); }} title={editTarget ? "Edit Leave Request" : "Apply for Leave"} size="lg">
        <div className="space-y-5">
          {/* Leave Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Leave Type *</label>
            <select
              value={leaveType}
              onChange={(e) => setLeaveType(e.target.value as LeaveType)}
              className="w-full px-3.5 py-2.5 text-sm border rounded-lg bg-white dark:bg-dark-800 text-gray-900 dark:text-white border-gray-300 dark:border-dark-600 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500"
            >
              {availableTypes.map(([type, info]) => (
                <option key={type} value={type}>{info.label}</option>
              ))}
            </select>
            <p className="mt-1 text-xs text-gray-500">{LEAVE_TYPE_INFO[leaveType].description}</p>

            {/* Balance info for selected type */}
            {selectedBalance && selectedBalance.type !== "loss_of_pay" && selectedBalance.totalDays > 0 && (
              <div className="mt-2 flex items-center gap-3 rounded-lg bg-gray-50 dark:bg-dark-800 px-3 py-2 text-xs">
                <span className="text-gray-500">Balance:</span>
                <span className="font-semibold text-gray-900 dark:text-white">{selectedBalance.remainingDays} days remaining</span>
                <span className="text-gray-400">of {selectedBalance.totalDays}</span>
              </div>
            )}
          </div>

          {/* Half Day Toggle */}
          <button type="button" onClick={() => { setIsHalfDay(!isHalfDay); if (!isHalfDay) setEndDate(startDate); }}
            className={`w-full flex items-center gap-3 rounded-xl border px-4 py-3 transition-all ${isHalfDay ? "border-amber-300 bg-amber-50 dark:border-amber-700 dark:bg-amber-900/20" : "border-gray-200 bg-gray-50 dark:border-dark-700 dark:bg-dark-800"}`}>
            <Clock className={`h-4 w-4 ${isHalfDay ? "text-amber-600" : "text-gray-400"}`} />
            <span className={`text-sm font-medium flex-1 text-left ${isHalfDay ? "text-amber-800 dark:text-amber-200" : "text-gray-700 dark:text-gray-300"}`}>Half Day Leave</span>
            <div className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors duration-200 ${isHalfDay ? "bg-amber-500" : "bg-gray-300 dark:bg-dark-600"}`}>
              <span className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transform transition-transform duration-200 mt-0.5 ${isHalfDay ? "translate-x-[18px]" : "translate-x-0.5"}`} />
            </div>
          </button>

          {/* Half Day Period — only when half day is selected */}
          {isHalfDay && (
            <div className="flex gap-3">
              <button type="button" onClick={() => setHalfDayPeriod("first_half")}
                className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all ${halfDayPeriod === "first_half" ? "border-amber-400 bg-amber-50 text-amber-700 dark:border-amber-600 dark:bg-amber-900/30 dark:text-amber-300" : "border-gray-200 bg-white text-gray-600 dark:border-dark-600 dark:bg-dark-800 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-dark-700"}`}>
                First Half <span className="text-xs opacity-60 ml-1">(Morning)</span>
              </button>
              <button type="button" onClick={() => setHalfDayPeriod("second_half")}
                className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all ${halfDayPeriod === "second_half" ? "border-amber-400 bg-amber-50 text-amber-700 dark:border-amber-600 dark:bg-amber-900/30 dark:text-amber-300" : "border-gray-200 bg-white text-gray-600 dark:border-dark-600 dark:bg-dark-800 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-dark-700"}`}>
                Second Half <span className="text-xs opacity-60 ml-1">(Afternoon)</span>
              </button>
            </div>
          )}

          {/* Dates */}
          <div className={`grid gap-4 ${isHalfDay ? "grid-cols-1" : "grid-cols-2"}`}>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">{isHalfDay ? "Date *" : "Start Date *"}</label>
              <input type="date" value={startDate} onChange={(e) => { setStartDate(e.target.value); if (isHalfDay) setEndDate(e.target.value); }}
                className="w-full px-3.5 py-2.5 text-sm border rounded-lg bg-white dark:bg-dark-800 text-gray-900 dark:text-white border-gray-300 dark:border-dark-600 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500" />
            </div>
            {!isHalfDay && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">End Date *</label>
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} min={startDate}
                  className="w-full px-3.5 py-2.5 text-sm border rounded-lg bg-white dark:bg-dark-800 text-gray-900 dark:text-white border-gray-300 dark:border-dark-600 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500" />
              </div>
            )}
          </div>

          {days > 0 && (
            <div className={`flex items-center gap-2 rounded-lg px-4 py-2 ${
              selectedBalance && selectedBalance.type !== "loss_of_pay" && days > selectedBalance.remainingDays
                ? "bg-rose-50 dark:bg-rose-900/20"
                : "bg-amber-50 dark:bg-amber-900/20"
            }`}>
              <Clock className={`h-4 w-4 ${
                selectedBalance && selectedBalance.type !== "loss_of_pay" && days > selectedBalance.remainingDays
                  ? "text-rose-600" : "text-amber-600"
              }`} />
              <span className={`text-sm font-medium ${
                selectedBalance && selectedBalance.type !== "loss_of_pay" && days > selectedBalance.remainingDays
                  ? "text-rose-700 dark:text-rose-300" : "text-amber-700 dark:text-amber-300"
              }`}>
                {days} working day(s) requested
                <span className="ml-1 text-xs opacity-70">(weekends excluded)</span>
                {selectedBalance && selectedBalance.type !== "loss_of_pay" && days > selectedBalance.remainingDays && (
                  <span className="ml-1">(exceeds balance of {selectedBalance.remainingDays})</span>
                )}
              </span>
            </div>
          )}

          {/* Reason */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Reason *</label>
            <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} placeholder="Describe the reason for your leave..."
              className="w-full px-3.5 py-2.5 text-sm border rounded-lg bg-white dark:bg-dark-800 text-gray-900 dark:text-white border-gray-300 dark:border-dark-600 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 resize-none" />
          </div>

          {/* Approval info */}
          <div className="flex items-center gap-2 rounded-lg bg-gray-50 dark:bg-dark-800 px-4 py-2.5 text-xs text-gray-500">
            <Info className="h-3.5 w-3.5 shrink-0" />
            <span>This request will be sent to <span className="font-medium text-gray-700 dark:text-gray-300">{reportingManager}</span> for approval.</span>
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t border-gray-100 dark:border-dark-700">
            <Button variant="secondary" onClick={() => { setShowApply(false); resetForm(); }}>Cancel</Button>
            <Button onClick={editTarget ? handleUpdate : handleApply} disabled={!startDate || !endDate || !reason}>
              {editTarget ? "Update Leave" : "Submit Leave Request"}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Withdraw Dialog */}
      <Dialog
        isOpen={Boolean(withdrawTarget)}
        onClose={() => { setWithdrawTarget(null); setWithdrawReason(""); }}
        onConfirm={handleWithdraw}
        title="Withdraw Leave"
        message={`Withdraw your ${withdrawTarget ? LEAVE_TYPE_INFO[withdrawTarget.type]?.label : ""} request (${withdrawTarget?.startDate} to ${withdrawTarget?.endDate})? This will notify ${reportingManager}.`}
        confirmText="Withdraw"
        cancelText="Cancel"
        type="warning"
      />

    </>)}
    </div>
  );
};

// ── Team Leave View ──
const TeamLeaveView: FC<{ directReportIds: Set<string>; userName: string }> = ({ directReportIds, userName }) => {
  const leaveStore = useLeaveStore();
  const { addNotification } = useNotificationStore();
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "approved" | "rejected">("pending");
  const [actionLeave, setActionLeave] = useState<{ id: string; action: "approve" | "reject" } | null>(null);
  const [comments, setComments] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const teamLeaves = useMemo(
    () => leaveStore.getAllLeaves().filter((l) => directReportIds.has(l.employeeId)),
    [leaveStore, directReportIds],
  );

  const filteredLeaves = useMemo(() => {
    let result = teamLeaves;

    // Filter by status
    if (statusFilter !== "all") {
      result = result.filter((l) => l.status === statusFilter);
    }

    // Filter by search term
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      result = result.filter((l) =>
        l.employeeName.toLowerCase().includes(term) ||
        (LEAVE_TYPE_INFO[l.type]?.label || l.type).toLowerCase().includes(term)
      );
    }

    return result;
  }, [teamLeaves, statusFilter, searchTerm]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredLeaves.length / pageSize));
  const pagedLeaves = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredLeaves.slice(start, start + pageSize);
  }, [filteredLeaves, currentPage, pageSize]);

  // Reset page when filter changes
  useMemo(() => {
    if (currentPage > totalPages) setCurrentPage(1);
  }, [currentPage, totalPages]);

  const pendingCount = teamLeaves.filter((l) => l.status === "pending").length;

  const handleAction = () => {
    if (!actionLeave) return;
    if (actionLeave.action === "approve") {
      leaveStore.approveLeave(actionLeave.id, userName, comments);
      addNotification({ title: "Leave Approved", message: "Leave request has been approved.", type: "success" });
    } else {
      leaveStore.rejectLeave(actionLeave.id, userName, comments);
      addNotification({ title: "Leave Rejected", message: "Leave request has been rejected.", type: "info" });
    }
    setActionLeave(null);
    setComments("");
  };

  const statusBadge = (status: string) => {
    const map: Record<string, "success" | "warning" | "danger" | "neutral"> = {
      approved: "success", pending: "warning", rejected: "danger", withdrawn: "neutral",
    };
    return <Badge variant={map[status] || "neutral"} dot>{status}</Badge>;
  };

  return (
    <>
      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search Bar */}
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name or leave type..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500/30"
          />
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-gray-400" />
          {(["pending", "all", "approved", "rejected"] as const).map((f) => (
            <button key={f} onClick={() => { setStatusFilter(f); setCurrentPage(1); }}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                statusFilter === f ? "bg-amber-600 text-white" : "bg-gray-100 dark:bg-dark-800 text-gray-600 dark:text-gray-400"
              }`}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
              {f === "pending" && pendingCount > 0 && (
                <span className="ml-1 bg-white/20 px-1.5 py-0.5 rounded text-[10px]">{pendingCount}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <p className="text-xs text-gray-500">
        Showing {pagedLeaves.length} of {filteredLeaves.length} leave request{filteredLeaves.length !== 1 ? "s" : ""}
      </p>

      {/* Leave Requests */}
      {pagedLeaves.length > 0 ? (
        <div className="space-y-4">
          {pagedLeaves.map((leave) => (
            <Card key={leave.id} className={`p-5 ${leave.status === "pending" ? "border-l-4 border-l-amber-400" : ""}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{leave.employeeName}</p>
                    <Badge variant="warning" size="sm">{LEAVE_TYPE_INFO[leave.type]?.label || leave.type}</Badge>
                    {statusBadge(leave.status)}
                  </div>
                  <div className="flex items-center gap-4 text-xs text-gray-500 mt-1">
                    <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{leave.startDate} → {leave.endDate}</span>
                    <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{leave.days} day(s)</span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 line-clamp-2 cursor-help" title={leave.reason}>{leave.reason}</p>
                  {leave.approvedBy && (
                    <p className="text-xs text-gray-400 mt-1">
                      {leave.status === "approved" ? "Approved" : "Rejected"} by {leave.approvedBy}
                      {leave.comments && ` — "${leave.comments}"`}
                    </p>
                  )}
                </div>
                {leave.status === "pending" && (
                  <div className="flex gap-2 shrink-0">
                    <Button variant="success" size="sm" onClick={() => setActionLeave({ id: leave.id, action: "approve" })}>
                      <CheckCircle className="h-4 w-4 mr-1" /> Approve
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => setActionLeave({ id: leave.id, action: "reject" })}>
                      <XCircle className="h-4 w-4 mr-1" /> Reject
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-16">
          <div className="text-center">
            <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No {statusFilter === "all" ? "" : statusFilter} leave requests</p>
            <p className="text-sm text-gray-400 mt-1">
              {searchTerm ? "Try adjusting your search term." : "Leave requests from your team will appear here."}
            </p>
          </div>
        </Card>
      )}

      {/* Pagination */}
      {filteredLeaves.length > pageSize && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredLeaves.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      )}

      {/* Action Modal */}
      <Modal isOpen={Boolean(actionLeave)} onClose={() => { setActionLeave(null); setComments(""); }}
        title={actionLeave?.action === "approve" ? "Approve Leave" : "Reject Leave"} size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {actionLeave?.action === "approve"
              ? "This will approve the leave request and notify the employee."
              : "This will reject the leave request. Please provide a reason."}
          </p>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Comments {actionLeave?.action === "reject" ? "*" : "(optional)"}
            </label>
            <textarea value={comments} onChange={(e) => setComments(e.target.value)} rows={3}
              placeholder="Add comments..."
              className="w-full px-3.5 py-2.5 text-sm border rounded-lg bg-white dark:bg-dark-800 text-gray-900 dark:text-white border-gray-300 dark:border-dark-600 focus:outline-none focus:ring-2 focus:ring-primary-500/30 resize-none" />
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => { setActionLeave(null); setComments(""); }}>Cancel</Button>
            <Button variant={actionLeave?.action === "approve" ? "success" : "danger"} onClick={handleAction}
              disabled={actionLeave?.action === "reject" && !comments.trim()}>
              {actionLeave?.action === "approve" ? "Approve" : "Reject"}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default Leave;
