using WorkKeeper.Core.Common;

namespace WorkKeeper.Core.Interfaces.Services;

public interface ILeaveService
{
    Task<Result<PagedResult<LeaveRequestDto>>> GetRequestsAsync(
        Guid currentUserId, bool isAdmin, Guid? employeeId, string? status, string? type,
        DateTime? startDate, DateTime? endDate, int page, int pageSize);
    Task<Result<LeaveRequestDto>> GetRequestByIdAsync(Guid id);
    Task<Result<LeaveRequestDto>> CreateRequestAsync(CreateLeaveRequest request);
    Task<Result<LeaveRequestDto>> UpdateRequestAsync(Guid id, UpdateLeaveRequest request, Guid currentUserId);
    Task<Result<LeaveRequestDto>> ApproveRequestAsync(Guid id, Guid approverId, bool isAdmin, string? comments);
    Task<Result<LeaveRequestDto>> RejectRequestAsync(Guid id, Guid rejecterId, bool isAdmin, string reason);
    Task<Result<LeaveRequestDto>> WithdrawRequestAsync(Guid id, Guid employeeId);
    Task<Result<LeaveRequestDto>> CancelRequestAsync(Guid id, Guid employeeId);
    Task<Result<List<LeaveBalanceDto>>> GetBalanceAsync(Guid employeeId, int year);
    Task<Result<List<LeaveConfigurationDto>>> GetConfigurationsAsync();
    Task<Result<LeaveConfigurationDto>> UpdateConfigurationAsync(Guid id, UpdateLeaveConfigurationRequest request);
    Task<Result<PagedResult<LeaveRequestDto>>> GetPendingApprovalsAsync(Guid currentUserId, bool isAdmin, int page, int pageSize);
    Task<Result<LeaveReportDto>> GetReportAsync(DateOnly startDate, DateOnly endDate, string? department, string? leaveType, Guid? employeeId);
}

public class LeaveRequestDto
{
    public Guid Id { get; set; }
    public Guid EmployeeId { get; set; }
    public string? EmployeeName { get; set; }
    public string? EmployeeCode { get; set; }
    public string? Department { get; set; }
    public string Type { get; set; } = string.Empty;
    public string StartDate { get; set; } = string.Empty;
    public string EndDate { get; set; } = string.Empty;
    public decimal Days { get; set; }
    public string Reason { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string? ApprovedBy { get; set; }
    public Guid? ApprovedById { get; set; }
    public string? ApprovedDate { get; set; }
    public string CreatedDate { get; set; } = string.Empty;
    public string? Comments { get; set; }
    public string? RejectionReason { get; set; }
    public List<string>? CopiedTo { get; set; }
}

public class LeaveBalanceDto
{
    public Guid Id { get; set; }
    public string Type { get; set; } = string.Empty;
    public string TypeDisplay { get; set; } = string.Empty;
    public decimal TotalDays { get; set; }
    public decimal UsedDays { get; set; }
    public decimal PendingDays { get; set; }
    public decimal AvailableDays { get; set; }
    public decimal CarryForward { get; set; }
    public int Year { get; set; }
}

public class LeaveConfigurationDto
{
    public Guid Id { get; set; }
    public string LeaveType { get; set; } = string.Empty;
    public string LeaveTypeDisplay { get; set; } = string.Empty;
    public int MaxDaysPerYear { get; set; }
    public int CarryForwardDays { get; set; }
    public int MinServiceDaysRequired { get; set; }
    public bool RequiresApproval { get; set; }
    public List<string> ApplicableStatuses { get; set; } = new();
}

public class CreateLeaveRequest
{
    public Guid EmployeeId { get; set; }
    public string Type { get; set; } = string.Empty;
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public string Reason { get; set; } = string.Empty;
    public List<string>? CopiedTo { get; set; }
}

public class UpdateLeaveRequest
{
    public DateOnly? StartDate { get; set; }
    public DateOnly? EndDate { get; set; }
    public string? Reason { get; set; }
    public List<string>? CopiedTo { get; set; }
}

public class UpdateLeaveConfigurationRequest
{
    public int? MaxDaysPerYear { get; set; }
    public int? CarryForwardDays { get; set; }
    public int? MinServiceDaysRequired { get; set; }
    public bool? RequiresApproval { get; set; }
    public List<string>? ApplicableStatuses { get; set; }
}

public class LeaveReportDto
{
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public int TotalRequests { get; set; }
    public int ApprovedRequests { get; set; }
    public int PendingRequests { get; set; }
    public int RejectedRequests { get; set; }
    public List<LeaveTypeSummary> ByType { get; set; } = new();
    public List<DepartmentLeaveSummary> ByDepartment { get; set; } = new();
    public List<EmployeeLeaveReport> Employees { get; set; } = new();
}

public class LeaveTypeSummary
{
    public string Type { get; set; } = string.Empty;
    public int RequestCount { get; set; }
    public decimal TotalDays { get; set; }
}

public class DepartmentLeaveSummary
{
    public string Department { get; set; } = string.Empty;
    public int RequestCount { get; set; }
    public decimal TotalDays { get; set; }
}

public class EmployeeLeaveReport
{
    public Guid EmployeeId { get; set; }
    public string EmployeeName { get; set; } = string.Empty;
    public string Department { get; set; } = string.Empty;
    public List<LeaveTypeDays> LeavesByType { get; set; } = new();
    public decimal TotalDaysTaken { get; set; }
}

public class LeaveTypeDays
{
    public string Type { get; set; } = string.Empty;
    public decimal Days { get; set; }
}
