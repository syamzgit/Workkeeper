import { LeaveBalance, LeaveConfiguration, LeaveRequest } from "@/types";
import { auditLogService } from "./auditLogService";
import { employeeService } from "./employeeService";
import { pushNotification } from "./notificationService";

const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));

const baseConfigurations: LeaveConfiguration[] = [
  {
    type: "privilege",
    maxDaysPerYear: 24,
    carryForwardDays: 12,
    requiresApproval: true,
    applicableTo: ["permanent"],
    description: "Granted at 2 days per month to confirmed employees.",
  },
  {
    type: "optional",
    maxDaysPerYear: 1,
    carryForwardDays: 0,
    requiresApproval: true,
    applicableTo: ["permanent"],
    description: "One paid day for eligible festival leave when there is no company holiday.",
  },
  {
    type: "paternity",
    maxDaysPerYear: 3,
    carryForwardDays: 0,
    requiresApproval: true,
    applicableTo: ["permanent"],
    description: "Three paid days for eligible employees.",
  },
  {
    type: "maternity",
    maxDaysPerYear: 180,
    carryForwardDays: 0,
    requiresApproval: true,
    applicableTo: ["permanent"],
    description: "Six months paid leave for eligible employees.",
  },
  {
    type: "bereavement",
    maxDaysPerYear: 3,
    carryForwardDays: 0,
    requiresApproval: true,
    applicableTo: ["permanent"],
    description: "Three paid days for bereavement.",
  },
  {
    type: "compensation",
    maxDaysPerYear: 10,
    carryForwardDays: 0,
    requiresApproval: true,
    applicableTo: ["permanent", "Trainee"],
    description: "Compensation leave credited on approval.",
  },
  {
    type: "loss_of_pay",
    maxDaysPerYear: 365,
    carryForwardDays: 0,
    requiresApproval: true,
    applicableTo: ["permanent", "probation", "Trainee"],
    description: "Unpaid leave when other leave types are not applicable.",
  },
];

let mockLeaveRequests: LeaveRequest[] = [
  {
    id: "leave_1",
    employeeId: "EMP001",
    employeeName: "John Doe",
    type: "privilege",
    startDate: "2026-03-20",
    endDate: "2026-03-21",
    days: 2,
    reason: "Family function",
    status: "approved",
    approvedBy: "Director Engineering",
    approvedDate: "2026-03-08",
    createdDate: "2026-03-05",
    copiedTo: ["Director Engineering"],
  },
  {
    id: "leave_2",
    employeeId: "EMP002",
    employeeName: "Alice Johnson",
    type: "optional",
    startDate: "2026-03-18",
    endDate: "2026-03-18",
    days: 1,
    reason: "Festival observance",
    status: "pending",
    createdDate: "2026-03-10",
    copiedTo: ["People Operations"],
  },
];

function getYearMonth(date: string) {
  return date.slice(0, 7);
}

function calculateDays(startDate: string, endDate: string) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  return Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
}

async function getEmploymentContext(employeeId: string) {
  const employee = await employeeService.getEmployeeById(employeeId);
  const profile = await employeeService.getProfile(employeeId);
  return {
    employee,
    profile,
    employmentStatus: profile.professional.status,
  };
}

function defaultBalanceFor(type: LeaveBalance["type"]): LeaveBalance {
  const config = baseConfigurations.find((item) => item.type === type)!;
  return {
    type,
    totalDays: config.maxDaysPerYear,
    usedDays: 0,
    remainingDays: config.maxDaysPerYear,
    carryForward: 0,
  };
}

async function buildLeaveBalances(employeeId: string): Promise<LeaveBalance[]> {
  const { profile, employmentStatus } = await getEmploymentContext(employeeId);
  const yearsWithOrganization = profile.professional.organizationExperience || 0;
  const approvedLeaves = mockLeaveRequests.filter(
    (request) => request.employeeId === employeeId && request.status === "approved",
  );

  const balances = baseConfigurations
    .filter(
      (configuration) =>
        configuration.type === "loss_of_pay" ||
        configuration.applicableTo.includes(employmentStatus),
    )
    .map((configuration) => {
      const approvedDays = approvedLeaves
        .filter((leave) => leave.type === configuration.type)
        .reduce((total, leave) => total + leave.days, 0);

      let totalDays = configuration.maxDaysPerYear;
      let carryForward = 0;

      if (configuration.type === "privilege") {
        if (employmentStatus === "probation") {
          const monthsOnProbation = Math.max(
            1,
            Math.ceil(
              (Date.now() - new Date(profile.professional.joinDate).getTime()) /
                (1000 * 60 * 60 * 24 * 30),
            ),
          );
          totalDays = monthsOnProbation * 2;
        }

        carryForward = Math.min(
          Math.max(0, yearsWithOrganization >= 5 ? 10 : 5),
          configuration.carryForwardDays,
        );
      }

      if (configuration.type === "optional") {
        totalDays = 1;
      }

      return {
        type: configuration.type,
        totalDays,
        usedDays: approvedDays,
        remainingDays: Math.max(0, totalDays + carryForward - approvedDays),
        carryForward,
      };
    });

  if (!balances.some((balance) => balance.type === "loss_of_pay")) {
    balances.push(defaultBalanceFor("loss_of_pay"));
  }

  return balances;
}

async function validateLeavePolicy(
  payload: Omit<LeaveRequest, "id" | "createdDate" | "approvedBy" | "approvedDate" | "updatedDate">,
) {
  const { employee, profile, employmentStatus } = await getEmploymentContext(payload.employeeId);
  const configuration = baseConfigurations.find((item) => item.type === payload.type);

  if (!configuration) {
    throw new Error("Unsupported leave type");
  }

  if (
    payload.type !== "loss_of_pay" &&
    (!configuration.applicableTo.includes(employmentStatus) || employmentStatus !== "permanent")
  ) {
    throw new Error("This leave type is only available to permanent employees");
  }

  if (employmentStatus === "Trainee" && payload.type !== "loss_of_pay" && payload.type !== "compensation") {
    throw new Error("Trainees can only use compensation leave or loss of pay");
  }

  if (payload.type === "optional" && payload.days !== 1) {
    throw new Error("Optional leave must be exactly one day");
  }

  if (payload.type === "paternity" && payload.days > 3) {
    throw new Error("Paternity leave cannot exceed three days");
  }

  if (payload.type === "bereavement" && payload.days > 3) {
    throw new Error("Bereavement leave cannot exceed three days");
  }

  if (payload.type === "maternity" && payload.days > 180) {
    throw new Error("Maternity leave cannot exceed 180 days");
  }

  if (!employee.reportingManager && configuration.requiresApproval) {
    throw new Error("A reporting manager is required for leave approval");
  }

  const balances = await buildLeaveBalances(payload.employeeId);
  const balance = balances.find((item) => item.type === payload.type);
  if (
    payload.type !== "loss_of_pay" &&
    payload.type !== "compensation" &&
    balance &&
    payload.days > balance.remainingDays
  ) {
    throw new Error("Insufficient leave balance");
  }

  return {
    employee,
    profile,
    employmentStatus,
    configuration,
  };
}

async function notifyLeaveEvent(
  leave: LeaveRequest,
  title: string,
  message: string,
  type: "success" | "warning" | "info",
) {
  await pushNotification({
    title,
    message,
    type,
    channel: "inApp",
    category: title.includes("Balance") ? "leave_balance" : "leave_status",
    action: {
      label: "Open Leave",
      url: "/leave",
    },
  });
  if (leave.copiedTo?.length) {
    await pushNotification({
      title: "Leave Request Copied",
      message: `This leave request was copied to ${leave.copiedTo.join(", ")}.`,
      type: "info",
      channel: "email",
      category: "leave_status",
      action: {
        label: "Open Leave",
        url: "/leave",
      },
    });
  }
}

export const leaveService = {
  getEmployeeLeaves: async (employeeId: string): Promise<LeaveRequest[]> => {
    await delay();
    return mockLeaveRequests
      .filter((request) => request.employeeId === employeeId)
      .sort((a, b) => b.createdDate.localeCompare(a.createdDate));
  },

  getLeaveBalance: async (employeeId: string): Promise<LeaveBalance[]> => {
    await delay();
    return buildLeaveBalances(employeeId);
  },

  getLeaveConfigurations: async (): Promise<LeaveConfiguration[]> => {
    await delay();
    return baseConfigurations;
  },

  getLeaveHistory: async (employeeId?: string): Promise<LeaveRequest[]> => {
    await delay();
    return employeeId
      ? mockLeaveRequests.filter((request) => request.employeeId === employeeId)
      : [...mockLeaveRequests];
  },

  getPendingLeaves: async (managerName?: string): Promise<LeaveRequest[]> => {
    await delay();
    if (!managerName) {
      return mockLeaveRequests.filter((request) => request.status === "pending");
    }

    return mockLeaveRequests.filter(
      (request) =>
        request.status === "pending" &&
        request.copiedTo?.includes(managerName),
    );
  },

  applyLeave: async (
    payload: Omit<
      LeaveRequest,
      "id" | "createdDate" | "status" | "approvedBy" | "approvedDate" | "updatedDate"
    >,
  ): Promise<LeaveRequest> => {
    await delay();
    const days = calculateDays(payload.startDate, payload.endDate);
    const nextPayload = { ...payload, days, status: "pending" as const };
    const { employee } = await validateLeavePolicy(nextPayload);

    const newLeave: LeaveRequest = {
      ...nextPayload,
      id: `leave_${Date.now()}`,
      status: "pending",
      createdDate: new Date().toISOString().split("T")[0],
      employeeName: payload.employeeName || employee.name,
      copiedTo: Array.from(new Set([employee.reportingManager, ...(payload.copiedTo || [])])),
    };

    mockLeaveRequests = [newLeave, ...mockLeaveRequests];

    await auditLogService.logAction({
      action: "create",
      entity: "leave",
      entityId: newLeave.id,
      changedBy: newLeave.employeeId,
      changes: {
        leave: {
          old: null,
          new: newLeave,
        },
      },
    });

    await notifyLeaveEvent(
      newLeave,
      "Leave Request Submitted",
      `${newLeave.employeeName} submitted ${newLeave.type.replace(/_/g, " ")} for ${newLeave.days} day(s).`,
      "info",
    );

    return newLeave;
  },

  withdrawLeave: async (leaveId: string, reason: string): Promise<LeaveRequest> => {
    await delay();
    const leave = mockLeaveRequests.find((request) => request.id === leaveId);
    if (!leave) {
      throw new Error("Leave request not found");
    }

    if (!["pending", "approved"].includes(leave.status)) {
      throw new Error("Only pending or approved leave can be withdrawn");
    }

    const previousStatus = leave.status;
    leave.status = "withdrawn";
    leave.withdrawalReason = reason;
    leave.updatedDate = new Date().toISOString().split("T")[0];

    await auditLogService.logAction({
      action: "update",
      entity: "leave",
      entityId: leave.id,
      changedBy: leave.employeeId,
      changes: {
        status: {
          old: previousStatus,
          new: "withdrawn",
        },
      },
    });

    await notifyLeaveEvent(
      leave,
      "Leave Withdrawn",
      `${leave.employeeName} withdrew a leave request for ${leave.startDate}.`,
      "warning",
    );

    return leave;
  },

  approveLeave: async (leaveId: string, approver: string, comments?: string): Promise<LeaveRequest> => {
    await delay();
    const leave = mockLeaveRequests.find((request) => request.id === leaveId);
    if (!leave) {
      throw new Error("Leave request not found");
    }

    leave.status = "approved";
    leave.approvedBy = approver;
    leave.approvedDate = new Date().toISOString().split("T")[0];
    leave.comments = comments;
    leave.updatedDate = new Date().toISOString().split("T")[0];

    await auditLogService.logAction({
      action: "update",
      entity: "leave",
      entityId: leave.id,
      changedBy: approver,
      changes: {
        status: {
          old: "pending",
          new: "approved",
        },
      },
    });

    await notifyLeaveEvent(
      leave,
      "Leave Approved",
      `${leave.employeeName}'s leave from ${leave.startDate} to ${leave.endDate} has been approved.`,
      "success",
    );

    return leave;
  },

  rejectLeave: async (leaveId: string, rejector: string, comments?: string): Promise<LeaveRequest> => {
    await delay();
    const leave = mockLeaveRequests.find((request) => request.id === leaveId);
    if (!leave) {
      throw new Error("Leave request not found");
    }

    leave.status = "rejected";
    leave.approvedBy = rejector;
    leave.approvedDate = new Date().toISOString().split("T")[0];
    leave.comments = comments;
    leave.updatedDate = new Date().toISOString().split("T")[0];

    await auditLogService.logAction({
      action: "update",
      entity: "leave",
      entityId: leave.id,
      changedBy: rejector,
      changes: {
        status: {
          old: "pending",
          new: "rejected",
        },
      },
    });

    await notifyLeaveEvent(
      leave,
      "Leave Rejected",
      `${leave.employeeName}'s leave from ${leave.startDate} to ${leave.endDate} has been rejected.`,
      "warning",
    );

    return leave;
  },

  getUpcomingLeaves: async (days = 14): Promise<LeaveRequest[]> => {
    await delay();
    const today = new Date();
    const finalDate = new Date(today.getTime() + days * 24 * 60 * 60 * 1000);
    return mockLeaveRequests.filter((request) => {
      const leaveDate = new Date(request.startDate);
      return request.status === "approved" && leaveDate >= today && leaveDate <= finalDate;
    });
  },

  processYearEndCarryForward: async (employeeId: string): Promise<LeaveBalance[]> => {
    await delay();
    const balances = await buildLeaveBalances(employeeId);
    await pushNotification({
      title: "Leave Balance Carry Forward",
      message: "Year-end leave carry forward has been recalculated.",
      type: "info",
      channel: "email",
      category: "leave_balance",
      action: {
        label: "Review Leave Balance",
        url: "/leave",
      },
    });
    return balances;
  },

  importLeavesFromCsv: async (rows: Array<Record<string, string>>): Promise<{
    imported: number;
    failed: number;
    errors: string[];
  }> => {
    let imported = 0;
    let failed = 0;
    const errors: string[] = [];

    for (const [index, row] of rows.entries()) {
      try {
        const leaveRequest: Omit<
          LeaveRequest,
          "id" | "createdDate" | "status" | "approvedBy" | "approvedDate" | "updatedDate"
        > = {
          employeeId: row.employee_id,
          employeeName: row.employee_name,
          type: row.leave_type as LeaveRequest["type"],
          startDate: row.start_date,
          endDate: row.end_date,
          days: calculateDays(row.start_date, row.end_date),
          reason: row.note || row.reason || "Imported from CSV",
          copiedTo: row.copied_to
            ? row.copied_to.split("|").map((item) => item.trim()).filter(Boolean)
            : [],
        };

        const created = await leaveService.applyLeave(leaveRequest);
        if (row.status === "approved") {
          await leaveService.approveLeave(created.id, row.approved_by || "Imported Approval");
        }
        if (row.status === "rejected") {
          await leaveService.rejectLeave(created.id, row.approved_by || "Imported Rejection");
        }
        imported += 1;
      } catch (error) {
        failed += 1;
        errors.push(`Row ${index + 2}: ${(error as Error).message}`);
      }
    }

    return { imported, failed, errors };
  },

  adjustLeaveBalance: async (
    employeeId: string,
    type: string,
    adjustment: number,
    reason: string,
  ) => {
    await delay();
    await pushNotification({
      title: "Leave Balance Adjusted",
      message: `${type.replace(/_/g, " ")} balance adjusted by ${adjustment} day(s). Reason: ${reason}`,
      type: "info",
      channel: "email",
      category: "leave_balance",
      action: {
        label: "Review Leave Balance",
        url: "/leave",
      },
    });
    return {
      employeeId,
      type,
      adjustment,
      reason,
      appliedDate: new Date().toISOString().split("T")[0],
    };
  },

  getAllLeaveBalances: async () => {
    await delay();
    const employees = await employeeService.getAllEmployees(1, 50);
    const balances = await Promise.all(
      employees.employees.map(async (employee) => ({
        employeeId: employee.employeeId,
        balances: await buildLeaveBalances(employee.employeeId),
      })),
    );
    return balances;
  },

  getLeaveBalanceSummaryByMonth: async (employeeId: string) => {
    await delay();
    const history = mockLeaveRequests.filter((request) => request.employeeId === employeeId);
    const grouped = history.reduce<Record<string, number>>((summary, request) => {
      const month = getYearMonth(request.startDate);
      summary[month] = (summary[month] || 0) + request.days;
      return summary;
    }, {});

    return Object.entries(grouped).map(([month, value]) => ({
      month,
      leaves: value,
    }));
  },
};
