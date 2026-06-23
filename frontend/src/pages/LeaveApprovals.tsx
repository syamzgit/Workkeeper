import { FC, useMemo, useState, useEffect } from "react";
import { Card, Badge, Button, Modal, Pagination } from "@/components/UI";
import { useAuthStore } from "@/store/authStore";
import { useTeamAccess } from "@/hooks/useTeamAccess";
import { useLeaveStore, LEAVE_TYPE_INFO } from "@/store/leaveStore";
import { useNotificationStore } from "@/store/notificationStore";
import {
  CheckCircle, XCircle, Calendar, Clock, Users, Filter, Search,
} from "lucide-react";

const LeaveApprovals: FC = () => {
  const { user } = useAuthStore();
  const { hasTeamAccess, directReportIds } = useTeamAccess();
  const leaveStore = useLeaveStore();
  const { addNotification } = useNotificationStore();

  useEffect(() => {
    useLeaveStore.getState().loadLeaves();
  }, []);

  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "approved" | "rejected">("pending");
  const [actionLeave, setActionLeave] = useState<{ id: string; action: "approve" | "reject" } | null>(null);
  const [comments, setComments] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  // Get leaves for reportees
  const teamLeaves = useMemo(() => {
    return leaveStore.getAllLeaves().filter((l) => directReportIds.has(l.employeeId));
  }, [leaveStore, directReportIds]);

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

    // Filter by date (check if selected date falls within leave period)
    if (dateFilter) {
      result = result.filter((l) => l.startDate <= dateFilter && l.endDate >= dateFilter);
    }

    return result;
  }, [teamLeaves, statusFilter, searchTerm, dateFilter]);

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
      leaveStore.approveLeave(actionLeave.id, user?.name || "", comments);
      addNotification({ title: "Leave Approved", message: "Leave request has been approved.", type: "success" });
    } else {
      leaveStore.rejectLeave(actionLeave.id, user?.name || "", comments);
      addNotification({ title: "Leave Rejected", message: "Leave request has been rejected.", type: "info" });
    }
    setActionLeave(null);
    setComments("");
  };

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

  const statusBadge = (status: string) => {
    const map: Record<string, "success" | "warning" | "danger" | "neutral"> = {
      approved: "success", pending: "warning", rejected: "danger", withdrawn: "neutral",
    };
    return <Badge variant={map[status] || "neutral"} dot>{status}</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Leave Approvals</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Review and manage leave requests from your team
          </p>
        </div>
        {pendingCount > 0 && (
          <Badge variant="warning" size="md">{pendingCount} Pending</Badge>
        )}
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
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

        {/* Date Filter */}
        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => { setDateFilter(e.target.value); setCurrentPage(1); }}
            className="pl-10 pr-3 py-2 text-sm border border-gray-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500/30 w-[150px]"
          />
          {dateFilter && (
            <button
              onClick={() => { setDateFilter(""); setCurrentPage(1); }}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
              title="Clear date"
            >
              ✕
            </button>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-gray-400" />
          {(["pending", "all", "approved", "rejected"] as const).map((f) => (
            <button key={f} onClick={() => { setStatusFilter(f); setCurrentPage(1); }}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                statusFilter === f
                  ? "bg-amber-600 text-white"
                  : "bg-gray-100 dark:bg-dark-800 text-gray-600 dark:text-gray-400"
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
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {leave.startDate} → {leave.endDate}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {leave.days} day(s)
                    </span>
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
              {searchTerm || dateFilter ? "Try adjusting your filters." : "Leave requests from your reportees will appear here."}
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
    </div>
  );
};

export default LeaveApprovals;
