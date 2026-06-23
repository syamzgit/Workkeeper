using WorkKeeper.Core.Common;

namespace WorkKeeper.Core.Interfaces.Services;

public interface IAttendanceService
{
    Task<Result<PagedResult<AttendanceRecordDto>>> GetAllAsync(
        Guid? employeeId, DateTime? startDate, DateTime? endDate, string? status, int page, int pageSize);
    Task<Result<DailyAttendanceDto>> GetDailyEntriesAsync(Guid employeeId, DateOnly date);
    Task<Result<List<AttendanceEntryDto>>> GetAllEntriesAsync(DateTime? startDate, DateTime? endDate, Guid? employeeId);
    Task<Result<TodaySummaryDto>> GetTodaySummaryAsync();
    Task<Result<AttendanceEntryDto>> CreateEntryAsync(CreateAttendanceRequest request);
    Task<Result<AttendanceEntryDto>> UpdateEntryAsync(Guid id, UpdateAttendanceRequest request, Guid actorId, bool isAdmin);
    Task<Result> DeleteEntryAsync(Guid id);
    Task<Result<AttendanceReportDto>> GetReportAsync(DateOnly startDate, DateOnly endDate, string? department, Guid? employeeId);
    Task<Result<WorkHoursReportDto>> GetWorkHoursReportAsync(DateOnly startDate, DateOnly endDate, string? department, Guid? employeeId);
}

public class AttendanceRecordDto
{
    public Guid Id { get; set; }
    public Guid EmployeeId { get; set; }
    public string? EmployeeName { get; set; }
    public string? EmployeeCode { get; set; }
    public string Date { get; set; } = string.Empty;
    public string? FirstIn { get; set; }
    public string? LastOut { get; set; }
    public string Status { get; set; } = string.Empty;
    public decimal WorkingHours { get; set; }
    public bool WorkingFromHome { get; set; }
    public string? Department { get; set; }
}

public class DailyAttendanceDto
{
    public Guid EmployeeId { get; set; }
    public string Date { get; set; } = string.Empty;
    public string? FirstIn { get; set; }
    public string? LastOut { get; set; }
    public decimal TotalHours { get; set; }
    public string Status { get; set; } = string.Empty;
    public bool IsWfh { get; set; }
    public List<AttendanceEntryDto> Entries { get; set; } = new();
}

public class AttendanceEntryDto
{
    public Guid Id { get; set; }
    public Guid EmployeeId { get; set; }
    public string? EmployeeName { get; set; }
    public string? EmployeeCode { get; set; }
    public string Date { get; set; } = string.Empty;
    public string Time { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public string Source { get; set; } = string.Empty;
    public bool WorkingFromHome { get; set; }
    public string? Remarks { get; set; }
}

public class TodaySummaryDto
{
    public int TotalEmployees { get; set; }
    public int PresentCount { get; set; }
    public int AbsentCount { get; set; }
    public int WfhCount { get; set; }
    public int OnLeaveCount { get; set; }
    public int LateArrivals { get; set; }
    public List<DepartmentSummary> ByDepartment { get; set; } = new();
}

public class DepartmentSummary
{
    public string Department { get; set; } = string.Empty;
    public int Present { get; set; }
    public int Absent { get; set; }
    public int Wfh { get; set; }
    public int OnLeave { get; set; }
}

public class CreateAttendanceRequest
{
    public Guid EmployeeId { get; set; }
    public DateOnly Date { get; set; }
    public TimeOnly Time { get; set; }
    public string Type { get; set; } = string.Empty;
    public string Source { get; set; } = "manual";
    public bool WorkingFromHome { get; set; }
    public string? Remarks { get; set; }
}

public class UpdateAttendanceRequest
{
    public TimeOnly? Time { get; set; }
    public bool? WorkingFromHome { get; set; }
    public string? Remarks { get; set; }
}

public class AttendanceReportDto
{
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public int TotalWorkDays { get; set; }
    public List<EmployeeAttendanceReport> Employees { get; set; } = new();
}

public class EmployeeAttendanceReport
{
    public Guid EmployeeId { get; set; }
    public string EmployeeName { get; set; } = string.Empty;
    public string EmployeeCode { get; set; } = string.Empty;
    public string Department { get; set; } = string.Empty;
    public int PresentDays { get; set; }
    public int AbsentDays { get; set; }
    public int WfhDays { get; set; }
    public int LeaveDays { get; set; }
    public decimal TotalHours { get; set; }
    public decimal AverageHours { get; set; }
}

public class WorkHoursReportDto
{
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public List<EmployeeWorkHoursReport> Employees { get; set; } = new();
}

public class EmployeeWorkHoursReport
{
    public Guid EmployeeId { get; set; }
    public string EmployeeName { get; set; } = string.Empty;
    public string Department { get; set; } = string.Empty;
    public decimal TotalHours { get; set; }
    public decimal ExpectedHours { get; set; }
    public decimal Overtime { get; set; }
    public decimal Deficit { get; set; }
    public List<DailyWorkHours> DailyBreakdown { get; set; } = new();
}

public class DailyWorkHours
{
    public string Date { get; set; } = string.Empty;
    public decimal Hours { get; set; }
    public string Status { get; set; } = string.Empty;
}
