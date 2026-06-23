import { LeaveRequest, APIResponse } from "@/types";
import { createAuditLog } from "./auditLogService";
import leavesData from "@/data/mockLeaves.json";

const _leaves: LeaveRequest[] = [...(leavesData as unknown as LeaveRequest[])];

export async function getPendingLeaveApprovals(): Promise<APIResponse<LeaveRequest[]>> {
  try {
    const pendingLeaves = _leaves.filter((l) => l.status === "pending");
    return delay({
      success: true,
      data: pendingLeaves,
    });
  } catch (error: any) {
    return delay({
      success: false,
      data: [],
      error: error.message || "Failed to fetch pending leave approvals",
    });
  }
}

export async function getAllLeaves(): Promise<APIResponse<LeaveRequest[]>> {
  try {
    return delay({
      success: true,
      data: [..._leaves],
    });
  } catch (error: any) {
    return delay({
      success: false,
      data: [],
      error: error.message || "Failed to fetch leaves",
    });
  }
}

export async function getEmployeeLeaves(
  employeeId: string,
): Promise<APIResponse<LeaveRequest[]>> {
  try {
    const employeeLeaves = _leaves.filter((l) => l.employeeId === employeeId);
    return delay({
      success: true,
      data: employeeLeaves,
    });
  } catch (error: any) {
    return delay({
      success: false,
      data: [],
      error: error.message || "Failed to fetch employee leaves",
    });
  }
}

export async function approveLeave(
  leaveRequestId: string,
  approvedBy: string,
  remarks?: string,
): Promise<APIResponse<LeaveRequest>> {
  try {
    const leaveIndex = _leaves.findIndex((l) => l.id === leaveRequestId);
    if (leaveIndex === -1) {
      return delay({
        success: false,
        data: null as any,
        error: "Leave request not found",
      });
    }

    const leave = _leaves[leaveIndex];
    const oldStatus = leave.status;

    _leaves[leaveIndex] = {
      ...leave,
      status: "approved",
      approvedBy,
      approvedDate: new Date().toISOString(),
      comments: remarks || leave.comments,
      updatedDate: new Date().toISOString(),
    };

    await createAuditLog(
      "update",
      "leave_approval",
      leaveRequestId,
      approvedBy,
      {
        status: { old: oldStatus, new: "approved" },
        remarks: { old: leave.comments || "", new: remarks || "" },
        approvedBy: { old: leave.approvedBy || "", new: approvedBy },
      },
    );

    return delay({
      success: true,
      data: _leaves[leaveIndex],
      message: "Leave approved successfully",
    });
  } catch (error: any) {
    return delay({
      success: false,
      data: null as any,
      error: error.message || "Failed to approve leave",
    });
  }
}

export async function rejectLeave(
  leaveRequestId: string,
  rejectedBy: string,
  reason: string,
): Promise<APIResponse<LeaveRequest>> {
  try {
    const leaveIndex = _leaves.findIndex((l) => l.id === leaveRequestId);
    if (leaveIndex === -1) {
      return delay({
        success: false,
        data: null as any,
        error: "Leave request not found",
      });
    }

    const leave = _leaves[leaveIndex];
    const oldStatus = leave.status;

    _leaves[leaveIndex] = {
      ...leave,
      status: "rejected",
      approvedBy: rejectedBy,
      approvedDate: new Date().toISOString(),
      comments: reason,
      updatedDate: new Date().toISOString(),
    };

    await createAuditLog(
      "update",
      "leave_approval",
      leaveRequestId,
      rejectedBy,
      {
        status: { old: oldStatus, new: "rejected" },
        reason: { old: "", new: reason },
        rejectedBy: { old: "", new: rejectedBy },
      },
    );

    return delay({
      success: true,
      data: _leaves[leaveIndex],
      message: "Leave rejected successfully",
    });
  } catch (error: any) {
    return delay({
      success: false,
      data: null as any,
      error: error.message || "Failed to reject leave",
    });
  }
}

export async function getLeaveApprovalStats(): Promise<
  APIResponse<{
    pending: number;
    approved: number;
    rejected: number;
    total: number;
  }>
> {
  try {
    const stats = {
      pending: _leaves.filter((l) => l.status === "pending").length,
      approved: _leaves.filter((l) => l.status === "approved").length,
      rejected: _leaves.filter((l) => l.status === "rejected").length,
      total: _leaves.length,
    };

    return delay({
      success: true,
      data: stats,
    });
  } catch (error: any) {
    return delay({
      success: false,
      data: null as any,
      error: error.message || "Failed to fetch leave approval stats",
    });
  }
}

function delay<T>(result: T, ms = 300): Promise<T> {
  return new Promise((res) => setTimeout(() => res(result), ms));
}
