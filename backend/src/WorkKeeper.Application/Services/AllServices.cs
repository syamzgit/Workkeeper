using WorkKeeper.Core.Common;
using WorkKeeper.Core.Interfaces.Repositories;
using WorkKeeper.Core.Interfaces.Services;
using WorkKeeper.Core.Entities;
using WorkKeeper.Core.Enums;
using System.Text.Json;

namespace WorkKeeper.Application.Services;

public class EmployeeService : IEmployeeService
{
    private readonly IUnitOfWork _unitOfWork;
    public EmployeeService(IUnitOfWork unitOfWork) { _unitOfWork = unitOfWork; }

    public async Task<Result<PagedResult<UserDto>>> GetAllAsync(int page, int pageSize, string? search, string? department, string? status, string? role)
    {
        var employees = await _unitOfWork.Employees.GetAllWithDetailsAsync();
        var query = employees.AsQueryable();

        if (!string.IsNullOrEmpty(search))
            query = query.Where(e => e.Name.Contains(search, StringComparison.OrdinalIgnoreCase) ||
                                     e.Email.Contains(search, StringComparison.OrdinalIgnoreCase) ||
                                     e.EmployeeId.Contains(search, StringComparison.OrdinalIgnoreCase));
        if (!string.IsNullOrEmpty(department))
            query = query.Where(e => e.Department == department);
        if (!string.IsNullOrEmpty(status) && Enum.TryParse<EmployeeStatus>(status, true, out var st))
            query = query.Where(e => e.Status == st);
        if (!string.IsNullOrEmpty(role) && Enum.TryParse<UserRole>(role, true, out var r))
            query = query.Where(e => e.Role == r);

        var total = query.Count();
        var items = query.Skip((page - 1) * pageSize).Take(pageSize).Select(MapToDto).ToList();

        return Result<PagedResult<UserDto>>.Success(new PagedResult<UserDto>
        {
            Items = items, TotalCount = total, Page = page, PageSize = pageSize
        });
    }

    public async Task<Result<UserDto>> GetByIdAsync(Guid id)
    {
        var emp = await _unitOfWork.Employees.GetWithDetailsAsync(id);
        return emp == null ? Result<UserDto>.Failure("Employee not found") : Result<UserDto>.Success(MapToDto(emp));
    }

    public async Task<Result<UserDto>> CreateAsync(CreateEmployeeRequest request)
    {
        if (await _unitOfWork.Employees.ExistsAsync(e => e.Email == request.Email))
            return Result<UserDto>.Failure("Email already exists");

        var employeeId = await _unitOfWork.Employees.GenerateNextEmployeeIdAsync();
        var employee = new Employee
        {
            EmployeeId = employeeId,
            Name = request.Name,
            Email = request.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password ?? "Password@123"),
            Phone = request.Phone ?? string.Empty,
            Department = request.Department,
            Designation = request.Designation,
            GroupName = request.GroupName ?? string.Empty,
            Office = request.Office ?? string.Empty,
            Team = request.Team ?? string.Empty,
            JoinDate = DateOnly.Parse(request.JoinDate),
            Role = Enum.TryParse<UserRole>(request.Role, true, out var role) ? role : UserRole.Employee,
            Status = Enum.TryParse<EmployeeStatus>(request.Status, true, out var status) ? status : EmployeeStatus.Active,
            ReportingManagerId = Guid.TryParse(request.ReportingManagerId, out var mgrId) ? mgrId : null,
            ShiftId = Guid.TryParse(request.ShiftId, out var shiftId) ? shiftId : null
        };

        await _unitOfWork.Employees.AddAsync(employee);
        await _unitOfWork.SaveChangesAsync();
        return Result<UserDto>.Success(MapToDto(employee));
    }

    public async Task<Result<UserDto>> UpdateAsync(Guid id, UpdateEmployeeRequest request)
    {
        var employee = await _unitOfWork.Employees.GetByIdAsync(id);
        if (employee == null) return Result<UserDto>.Failure("Employee not found");

        if (request.Name != null) employee.Name = request.Name;
        if (request.Phone != null) employee.Phone = request.Phone;
        if (request.Department != null) employee.Department = request.Department;
        if (request.Designation != null) employee.Designation = request.Designation;
        if (request.GroupName != null) employee.GroupName = request.GroupName;
        if (request.Office != null) employee.Office = request.Office;
        if (request.Team != null) employee.Team = request.Team;
        if (request.Status != null && Enum.TryParse<EmployeeStatus>(request.Status, true, out var status))
            employee.Status = status;
        if (request.Role != null && Enum.TryParse<UserRole>(request.Role, true, out var role))
            employee.Role = role;
        if (request.ReportingManagerId != null)
            employee.ReportingManagerId = Guid.TryParse(request.ReportingManagerId, out var mgrId) ? mgrId : null;
        if (request.ShiftId != null)
            employee.ShiftId = Guid.TryParse(request.ShiftId, out var shiftId) ? shiftId : null;

        await _unitOfWork.SaveChangesAsync();
        return Result<UserDto>.Success(MapToDto(employee));
    }

    public async Task<Result> DeleteAsync(Guid id)
    {
        var employee = await _unitOfWork.Employees.GetByIdAsync(id);
        if (employee == null) return Result.Failure("Employee not found");
        _unitOfWork.Employees.Remove(employee);
        await _unitOfWork.SaveChangesAsync();
        return Result.Success();
    }

    public async Task<Result<EmployeeProfileDto>> GetProfileAsync(Guid id)
    {
        var emp = await _unitOfWork.Employees.GetWithDetailsAsync(id);
        if (emp == null) return Result<EmployeeProfileDto>.Failure("Employee not found");
        return Result<EmployeeProfileDto>.Success(new EmployeeProfileDto
        {
            Id = emp.Id, EmployeeId = emp.EmployeeId, Name = emp.Name, Email = emp.Email,
            Department = emp.Department, Designation = emp.Designation, Phone = emp.Phone,
            JoinDate = emp.JoinDate.ToString("yyyy-MM-dd"), Status = emp.Status.ToString().ToLower(),
            Role = emp.Role.ToString().ToLower(), Office = emp.Office, Team = emp.Team,
            YearsOfExperience = emp.YearsOfExperience, TotalExperience = emp.TotalExperience ?? 0,
            OrganizationExperience = emp.OrganizationExperience ?? 0, ContractType = emp.ContractType.ToString().ToLower(),
            ReportingManager = emp.ReportingManager?.Name
        });
    }

    public async Task<Result<EmployeeProfileDto>> UpdateProfileAsync(Guid id, UpdateProfileRequest request)
    {
        var emp = await _unitOfWork.Employees.GetByIdAsync(id);
        if (emp == null) return Result<EmployeeProfileDto>.Failure("Employee not found");
        if (request.Phone != null) emp.Phone = request.Phone;
        await _unitOfWork.SaveChangesAsync();
        return await GetProfileAsync(id);
    }

    public async Task<Result<List<ManagerDto>>> GetManagersAsync()
    {
        var employees = await _unitOfWork.Employees.GetAllAsync();
        var managers = employees.Where(e => e.Role == UserRole.Admin ||
            e.Designation.Contains("Manager", StringComparison.OrdinalIgnoreCase) ||
            e.Designation.Contains("Lead", StringComparison.OrdinalIgnoreCase))
            .Select(e => new ManagerDto { Id = e.Id, Name = e.Name, Department = e.Department })
            .ToList();
        return Result<List<ManagerDto>>.Success(managers);
    }

    public async Task<Result<List<string>>> GetDepartmentsAsync()
    {
        var employees = await _unitOfWork.Employees.GetAllAsync();
        var departments = employees.Select(e => e.Department).Distinct().OrderBy(d => d).ToList();
        return Result<List<string>>.Success(departments);
    }

    private static UserDto MapToDto(Employee e) => new()
    {
        Id = e.Id, EmployeeId = e.EmployeeId, Name = e.Name, Email = e.Email,
        Avatar = e.AvatarUrl, Department = e.Department, Designation = e.Designation,
        ReportingManager = e.ReportingManager?.Name ?? "", Group = e.GroupName,
        Office = e.Office, Team = e.Team, Status = e.Status.ToString().ToLower(),
        Role = e.Role.ToString().ToLower(), JoinDate = e.JoinDate.ToString("yyyy-MM-dd"),
        Phone = e.Phone, YearsOfExperience = e.YearsOfExperience,
        ShiftId = e.ShiftId?.ToString(), CreatedDate = e.CreatedAt.ToString("yyyy-MM-dd")
    };
}

public class AttendanceService : IAttendanceService
{
    private readonly IUnitOfWork _unitOfWork;
    public AttendanceService(IUnitOfWork unitOfWork) { _unitOfWork = unitOfWork; }

    public async Task<Result<PagedResult<AttendanceRecordDto>>> GetAllAsync(
        Guid? employeeId, DateTime? startDate, DateTime? endDate, string? status, int page, int pageSize)
    {
        var start = startDate.HasValue ? DateOnly.FromDateTime(startDate.Value) : DateOnly.FromDateTime(DateTime.UtcNow.AddMonths(-1));
        var end = endDate.HasValue ? DateOnly.FromDateTime(endDate.Value) : DateOnly.FromDateTime(DateTime.UtcNow);

        IEnumerable<AttendanceDaily> records;
        if (employeeId.HasValue)
            records = await _unitOfWork.AttendanceDaily.GetByEmployeeAndDateRangeAsync(employeeId.Value, start, end);
        else
            records = await _unitOfWork.AttendanceDaily.GetByDateRangeAsync(start, end);

        var query = records.AsQueryable();
        if (!string.IsNullOrEmpty(status) && Enum.TryParse<AttendanceStatus>(status, true, out var st))
            query = query.Where(r => r.Status == st);

        var total = query.Count();
        var items = query.Skip((page - 1) * pageSize).Take(pageSize)
            .AsEnumerable()
            .Select(d => new AttendanceRecordDto
            {
                Id = d.Id, EmployeeId = d.EmployeeId, EmployeeName = d.Employee?.Name,
                EmployeeCode = d.Employee?.EmployeeId, Date = d.Date.ToString("yyyy-MM-dd"),
                FirstIn = d.FirstIn?.ToString("HH:mm"), LastOut = d.LastOut?.ToString("HH:mm"),
                Status = d.Status.ToString().ToLower(), WorkingHours = d.WorkingHours,
                WorkingFromHome = d.WorkingFromHome, Department = d.Employee?.Department
            }).ToList();

        return Result<PagedResult<AttendanceRecordDto>>.Success(new PagedResult<AttendanceRecordDto>
        { Items = items, TotalCount = total, Page = page, PageSize = pageSize });
    }

    public async Task<Result<DailyAttendanceDto>> GetDailyEntriesAsync(Guid employeeId, DateOnly date)
    {
        var entries = (await _unitOfWork.AttendanceEntries.GetByEmployeeAndDateAsync(employeeId, date)).ToList();
        var daily = await _unitOfWork.AttendanceDaily.GetByEmployeeAndDateAsync(employeeId, date);

        return Result<DailyAttendanceDto>.Success(new DailyAttendanceDto
        {
            EmployeeId = employeeId, Date = date.ToString("yyyy-MM-dd"),
            FirstIn = daily?.FirstIn?.ToString("HH:mm"), LastOut = daily?.LastOut?.ToString("HH:mm"),
            TotalHours = daily?.WorkingHours ?? 0, Status = (daily?.Status ?? AttendanceStatus.Absent).ToString().ToLower(),
            IsWfh = entries.Any(e => e.WorkingFromHome),
            Entries = entries.Select(e => new AttendanceEntryDto
            {
                Id = e.Id, EmployeeId = e.EmployeeId, Date = e.Date.ToString("yyyy-MM-dd"),
                Time = e.Time.ToString("HH:mm"), Type = e.Type.ToString().ToLower(),
                Source = e.Source.ToString().ToLower(), WorkingFromHome = e.WorkingFromHome, Remarks = e.Remarks
            }).ToList()
        });
    }

    public async Task<Result<List<AttendanceEntryDto>>> GetAllEntriesAsync(DateTime? startDate, DateTime? endDate, Guid? employeeId)
    {
        var start = startDate.HasValue ? DateOnly.FromDateTime(startDate.Value) : (DateOnly?)null;
        var end = endDate.HasValue ? DateOnly.FromDateTime(endDate.Value) : (DateOnly?)null;
        var entries = await _unitOfWork.AttendanceEntries.GetAllWithEmployeeAsync(start, end, employeeId);
        var list = entries.Select(e => new AttendanceEntryDto
        {
            Id = e.Id, EmployeeId = e.EmployeeId,
            EmployeeName = e.Employee != null ? e.Employee.Name : null,
            EmployeeCode = e.Employee != null ? e.Employee.EmployeeId : null,
            Date = e.Date.ToString("yyyy-MM-dd"), Time = e.Time.ToString("HH:mm"),
            Type = e.Type.ToString().ToLower(), Source = e.Source.ToString().ToLower(),
            WorkingFromHome = e.WorkingFromHome, Remarks = e.Remarks
        }).ToList();
        return Result<List<AttendanceEntryDto>>.Success(list);
    }

    public async Task<Result<TodaySummaryDto>> GetTodaySummaryAsync()
    {
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var employees = await _unitOfWork.Employees.GetAllAsync();
        var attendance = (await _unitOfWork.AttendanceDaily.GetByDateAsync(today)).ToList();

        var presentIds = attendance.Where(a => a.Status == AttendanceStatus.Present).Select(a => a.EmployeeId).ToHashSet();
        var wfhIds = attendance.Where(a => a.Status == AttendanceStatus.Wfh).Select(a => a.EmployeeId).ToHashSet();

        var summary = new TodaySummaryDto
        {
            TotalEmployees = employees.Count(),
            PresentCount = presentIds.Count,
            WfhCount = wfhIds.Count,
            AbsentCount = employees.Count() - presentIds.Count - wfhIds.Count,
            ByDepartment = employees.GroupBy(e => e.Department).Select(g => new DepartmentSummary
            {
                Department = g.Key,
                Present = g.Count(e => presentIds.Contains(e.Id)),
                Wfh = g.Count(e => wfhIds.Contains(e.Id)),
                Absent = g.Count(e => !presentIds.Contains(e.Id) && !wfhIds.Contains(e.Id))
            }).ToList()
        };

        return Result<TodaySummaryDto>.Success(summary);
    }

    public async Task<Result<AttendanceEntryDto>> CreateEntryAsync(CreateAttendanceRequest request)
    {
        var entry = new AttendanceEntry
        {
            EmployeeId = request.EmployeeId, Date = request.Date,
            Type = Enum.TryParse<PunchType>(request.Type, true, out var type) ? type : PunchType.In,
            Time = request.Time,
            Source = Enum.TryParse<AttendanceSource>(request.Source, true, out var source) ? source : AttendanceSource.Manual,
            WorkingFromHome = request.WorkingFromHome, Remarks = request.Remarks,
            CreatedById = request.EmployeeId
        };

        await _unitOfWork.AttendanceEntries.AddAsync(entry);
        await UpdateDailySummary(entry.EmployeeId, entry.Date);
        await _unitOfWork.SaveChangesAsync();

        return Result<AttendanceEntryDto>.Success(new AttendanceEntryDto
        {
            Id = entry.Id, EmployeeId = entry.EmployeeId, Date = entry.Date.ToString("yyyy-MM-dd"),
            Time = entry.Time.ToString("HH:mm"), Type = entry.Type.ToString().ToLower(),
            Source = entry.Source.ToString().ToLower(), WorkingFromHome = entry.WorkingFromHome, Remarks = entry.Remarks
        });
    }

    public async Task<Result<AttendanceEntryDto>> UpdateEntryAsync(Guid id, UpdateAttendanceRequest request, Guid actorId, bool isAdmin)
    {
        var entry = await _unitOfWork.AttendanceEntries.GetByIdAsync(id);
        if (entry == null) return Result<AttendanceEntryDto>.Failure("Entry not found");
        if (!isAdmin && entry.EmployeeId != actorId) return Result<AttendanceEntryDto>.Failure("Not authorized");

        if (request.Time.HasValue) entry.Time = request.Time.Value;
        if (request.WorkingFromHome.HasValue) entry.WorkingFromHome = request.WorkingFromHome.Value;
        if (request.Remarks != null) entry.Remarks = request.Remarks;

        await UpdateDailySummary(entry.EmployeeId, entry.Date);
        await _unitOfWork.SaveChangesAsync();

        return Result<AttendanceEntryDto>.Success(new AttendanceEntryDto
        {
            Id = entry.Id, EmployeeId = entry.EmployeeId, Date = entry.Date.ToString("yyyy-MM-dd"),
            Time = entry.Time.ToString("HH:mm"), Type = entry.Type.ToString().ToLower(),
            Source = entry.Source.ToString().ToLower(), WorkingFromHome = entry.WorkingFromHome, Remarks = entry.Remarks
        });
    }

    public async Task<Result> DeleteEntryAsync(Guid id)
    {
        var entry = await _unitOfWork.AttendanceEntries.GetByIdAsync(id);
        if (entry == null) return Result.Failure("Entry not found");
        var date = entry.Date;
        var empId = entry.EmployeeId;
        _unitOfWork.AttendanceEntries.Remove(entry);
        await UpdateDailySummary(empId, date);
        await _unitOfWork.SaveChangesAsync();
        return Result.Success();
    }

    public async Task<Result<AttendanceReportDto>> GetReportAsync(DateOnly startDate, DateOnly endDate, string? department, Guid? employeeId)
    {
        var employees = (await _unitOfWork.Employees.GetAllAsync()).ToList();
        if (!string.IsNullOrEmpty(department))
            employees = employees.Where(e => e.Department == department).ToList();
        if (employeeId.HasValue)
            employees = employees.Where(e => e.Id == employeeId.Value).ToList();

        var report = new AttendanceReportDto { StartDate = startDate, EndDate = endDate };
        foreach (var emp in employees)
        {
            var records = await _unitOfWork.AttendanceDaily.GetByEmployeeAndDateRangeAsync(emp.Id, startDate, endDate);
            var list = records.ToList();
            report.Employees.Add(new EmployeeAttendanceReport
            {
                EmployeeId = emp.Id, EmployeeName = emp.Name, EmployeeCode = emp.EmployeeId, Department = emp.Department,
                PresentDays = list.Count(r => r.Status == AttendanceStatus.Present),
                WfhDays = list.Count(r => r.Status == AttendanceStatus.Wfh),
                TotalHours = list.Sum(r => r.WorkingHours),
                AverageHours = list.Count > 0 ? list.Average(r => r.WorkingHours) : 0
            });
        }
        return Result<AttendanceReportDto>.Success(report);
    }

    public async Task<Result<WorkHoursReportDto>> GetWorkHoursReportAsync(DateOnly startDate, DateOnly endDate, string? department, Guid? employeeId)
    {
        var employees = (await _unitOfWork.Employees.GetAllAsync()).ToList();
        if (!string.IsNullOrEmpty(department))
            employees = employees.Where(e => e.Department == department).ToList();
        if (employeeId.HasValue)
            employees = employees.Where(e => e.Id == employeeId.Value).ToList();

        var report = new WorkHoursReportDto { StartDate = startDate, EndDate = endDate };
        foreach (var emp in employees)
        {
            var records = await _unitOfWork.AttendanceDaily.GetByEmployeeAndDateRangeAsync(emp.Id, startDate, endDate);
            var total = records.Sum(r => r.WorkingHours);
            report.Employees.Add(new EmployeeWorkHoursReport
            {
                EmployeeId = emp.Id, EmployeeName = emp.Name, Department = emp.Department,
                TotalHours = total, ExpectedHours = 8 * records.Count(), Overtime = Math.Max(0, total - 8 * records.Count())
            });
        }
        return Result<WorkHoursReportDto>.Success(report);
    }

    private async Task UpdateDailySummary(Guid employeeId, DateOnly date)
    {
        var entries = (await _unitOfWork.AttendanceEntries.GetByEmployeeAndDateAsync(employeeId, date)).ToList();
        var daily = await _unitOfWork.AttendanceDaily.GetByEmployeeAndDateAsync(employeeId, date);

        var inEntries = entries.Where(e => e.Type == PunchType.In).OrderBy(e => e.Time).ToList();
        var outEntries = entries.Where(e => e.Type == PunchType.Out).OrderByDescending(e => e.Time).ToList();
        var hours = CalculateHours(inEntries.FirstOrDefault()?.Time, outEntries.FirstOrDefault()?.Time);

        if (daily == null)
        {
            daily = new AttendanceDaily { EmployeeId = employeeId, Date = date };
            await _unitOfWork.AttendanceDaily.AddAsync(daily);
        }

        daily.FirstIn = inEntries.FirstOrDefault()?.Time;
        daily.LastOut = outEntries.FirstOrDefault()?.Time;
        daily.WorkingHours = hours;
        daily.WorkingFromHome = entries.Any(e => e.WorkingFromHome);
        daily.Status = entries.Count == 0 ? AttendanceStatus.Absent :
            entries.Any(e => e.WorkingFromHome) ? AttendanceStatus.Wfh :
            hours >= 4 ? AttendanceStatus.Present : AttendanceStatus.HalfDay;
        daily.Source = entries.FirstOrDefault()?.Source ?? AttendanceSource.Manual;
    }

    private static decimal CalculateHours(TimeOnly? inTime, TimeOnly? outTime)
    {
        if (inTime == null || outTime == null) return 0;
        var diff = outTime.Value.ToTimeSpan() - inTime.Value.ToTimeSpan();
        if (diff.TotalMinutes < 0) diff = diff.Add(TimeSpan.FromHours(24));
        return Math.Round((decimal)(diff.TotalMinutes - 60) / 60, 2);
    }
}

public class LeaveService : ILeaveService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly INotificationService _notificationService;
    public LeaveService(IUnitOfWork unitOfWork, INotificationService notificationService)
    {
        _unitOfWork = unitOfWork;
        _notificationService = notificationService;
    }

    public async Task<Result<PagedResult<LeaveRequestDto>>> GetRequestsAsync(
        Guid currentUserId, bool isAdmin, Guid? employeeId, string? status, string? type,
        DateTime? startDate, DateTime? endDate, int page, int pageSize)
    {
        IEnumerable<LeaveRequest> leaves;
        if (isAdmin)
        {
            // Admins see everything, optionally filtered to a single employee.
            leaves = employeeId.HasValue
                ? await _unitOfWork.LeaveRequests.GetByEmployeeAsync(employeeId.Value)
                : await _unitOfWork.LeaveRequests.GetAllWithDetailsAsync();
        }
        else
        {
            // Everyone else sees their own requests plus those of their direct reports
            // (so a reporting manager can see their team's leave). An explicit employeeId
            // filter is honoured only when it targets one of those visible employees.
            var visible = await _unitOfWork.LeaveRequests.GetVisibleToUserAsync(currentUserId);
            leaves = employeeId.HasValue
                ? visible.Where(l => l.EmployeeId == employeeId.Value)
                : visible;
        }

        var query = leaves.AsQueryable();
        if (!string.IsNullOrEmpty(status) && Enum.TryParse<LeaveStatus>(status, true, out var st))
            query = query.Where(l => l.Status == st);
        if (!string.IsNullOrEmpty(type) && Enum.TryParse<LeaveType>(type, true, out var lt))
            query = query.Where(l => l.Type == lt);

        var total = query.Count();
        var items = query.OrderByDescending(l => l.CreatedAt)
            .Skip((page - 1) * pageSize).Take(pageSize).Select(MapToDto).ToList();

        return Result<PagedResult<LeaveRequestDto>>.Success(new PagedResult<LeaveRequestDto>
        { Items = items, TotalCount = total, Page = page, PageSize = pageSize });
    }

    public async Task<Result<LeaveRequestDto>> GetRequestByIdAsync(Guid id)
    {
        var leave = await _unitOfWork.LeaveRequests.GetWithDetailsAsync(id);
        return leave == null ? Result<LeaveRequestDto>.Failure("Leave request not found") : Result<LeaveRequestDto>.Success(MapToDto(leave));
    }

    public async Task<Result<LeaveRequestDto>> CreateRequestAsync(CreateLeaveRequest request)
    {
        var days = (request.EndDate.ToDateTime(TimeOnly.MinValue) - request.StartDate.ToDateTime(TimeOnly.MinValue)).Days + 1;
        var leave = new LeaveRequest
        {
            EmployeeId = request.EmployeeId,
            Type = Enum.TryParse<LeaveType>(request.Type, true, out var lt) ? lt : LeaveType.Privilege,
            StartDate = request.StartDate, EndDate = request.EndDate, Days = days,
            Reason = request.Reason, Status = LeaveStatus.Pending
        };

        if (request.CopiedTo != null)
            leave.CopiedTo = request.CopiedTo.Select(c => new LeaveRequestCopiedTo { CopiedToName = c }).ToList();

        await _unitOfWork.LeaveRequests.AddAsync(leave);
        await _unitOfWork.SaveChangesAsync();

        // Notify the reporting manager so the request surfaces in their approvals view.
        var employee = await _unitOfWork.Employees.GetByIdAsync(request.EmployeeId);
        var managerId = employee?.ReportingManagerId ?? employee?.LineManagerId;
        if (managerId.HasValue)
        {
            await _notificationService.SendAsync(
                managerId.Value,
                "New leave request",
                $"{employee!.Name} requested {FormatLeaveType(leave.Type)} from {leave.StartDate:yyyy-MM-dd} to {leave.EndDate:yyyy-MM-dd}.",
                "info",
                "leave_status");
        }

        return Result<LeaveRequestDto>.Success(MapToDto(leave));
    }

    public async Task<Result<LeaveRequestDto>> UpdateRequestAsync(Guid id, UpdateLeaveRequest request, Guid currentUserId)
    {
        var leave = await _unitOfWork.LeaveRequests.GetWithDetailsAsync(id);
        if (leave == null) return Result<LeaveRequestDto>.Failure("Leave request not found");
        if (leave.EmployeeId != currentUserId) return Result<LeaveRequestDto>.Failure("Not authorized");
        if (leave.Status != LeaveStatus.Pending) return Result<LeaveRequestDto>.Failure("Can only update pending requests");

        if (request.StartDate.HasValue) leave.StartDate = request.StartDate.Value;
        if (request.EndDate.HasValue) leave.EndDate = request.EndDate.Value;
        if (request.Reason != null) leave.Reason = request.Reason;
        leave.Days = (leave.EndDate.ToDateTime(TimeOnly.MinValue) - leave.StartDate.ToDateTime(TimeOnly.MinValue)).Days + 1;

        await _unitOfWork.SaveChangesAsync();
        return Result<LeaveRequestDto>.Success(MapToDto(leave));
    }

    public async Task<Result<LeaveRequestDto>> ApproveRequestAsync(Guid id, Guid approverId, bool isAdmin, string? comments)
    {
        var leave = await _unitOfWork.LeaveRequests.GetWithDetailsAsync(id);
        if (leave == null) return Result<LeaveRequestDto>.Failure("Leave request not found");

        var authError = await EnsureCanApproveAsync(leave, approverId, isAdmin);
        if (authError != null) return Result<LeaveRequestDto>.Failure(authError);

        if (leave.Status != LeaveStatus.Pending)
            return Result<LeaveRequestDto>.Failure("Only pending requests can be approved");

        leave.Status = LeaveStatus.Approved;
        leave.ApprovedById = approverId;
        leave.ApprovedAt = DateTime.UtcNow;
        leave.Comments = comments;

        var balance = await _unitOfWork.LeaveBalances.GetByEmployeeTypeAndYearAsync(leave.EmployeeId, leave.Type, leave.StartDate.Year);
        if (balance != null) balance.UsedDays += leave.Days;

        await _unitOfWork.SaveChangesAsync();

        await _notificationService.SendAsync(
            leave.EmployeeId,
            "Leave approved",
            $"Your {FormatLeaveType(leave.Type)} from {leave.StartDate:yyyy-MM-dd} to {leave.EndDate:yyyy-MM-dd} was approved.",
            "success",
            "leave_status");

        return Result<LeaveRequestDto>.Success(MapToDto(leave));
    }

    public async Task<Result<LeaveRequestDto>> RejectRequestAsync(Guid id, Guid rejecterId, bool isAdmin, string reason)
    {
        var leave = await _unitOfWork.LeaveRequests.GetWithDetailsAsync(id);
        if (leave == null) return Result<LeaveRequestDto>.Failure("Leave request not found");

        var authError = await EnsureCanApproveAsync(leave, rejecterId, isAdmin);
        if (authError != null) return Result<LeaveRequestDto>.Failure(authError);

        if (leave.Status != LeaveStatus.Pending)
            return Result<LeaveRequestDto>.Failure("Only pending requests can be rejected");

        leave.Status = LeaveStatus.Rejected;
        leave.ApprovedById = rejecterId;
        leave.ApprovedAt = DateTime.UtcNow;
        leave.RejectionReason = reason;
        await _unitOfWork.SaveChangesAsync();

        await _notificationService.SendAsync(
            leave.EmployeeId,
            "Leave rejected",
            $"Your {FormatLeaveType(leave.Type)} from {leave.StartDate:yyyy-MM-dd} to {leave.EndDate:yyyy-MM-dd} was rejected. Reason: {reason}",
            "warning",
            "leave_status");

        return Result<LeaveRequestDto>.Success(MapToDto(leave));
    }

    // An approver is authorized if they are an Admin, or the requesting employee's
    // reporting/line manager. Employees may never approve their own request.
    private async Task<string?> EnsureCanApproveAsync(LeaveRequest leave, Guid approverId, bool isAdmin)
    {
        if (isAdmin) return null;
        if (leave.EmployeeId == approverId)
            return "You cannot approve your own leave request";

        var employee = await _unitOfWork.Employees.GetByIdAsync(leave.EmployeeId);
        if (employee != null &&
            (employee.ReportingManagerId == approverId || employee.LineManagerId == approverId))
            return null;

        return "You are not authorized to approve this request";
    }

    public async Task<Result<LeaveRequestDto>> WithdrawRequestAsync(Guid id, Guid employeeId)
    {
        var leave = await _unitOfWork.LeaveRequests.GetWithDetailsAsync(id);
        if (leave == null) return Result<LeaveRequestDto>.Failure("Leave request not found");
        if (leave.EmployeeId != employeeId) return Result<LeaveRequestDto>.Failure("Not authorized");
        if (leave.Status != LeaveStatus.Pending) return Result<LeaveRequestDto>.Failure("Can only withdraw pending requests");

        leave.Status = LeaveStatus.Withdrawn;
        await _unitOfWork.SaveChangesAsync();
        return Result<LeaveRequestDto>.Success(MapToDto(leave));
    }

    public async Task<Result<LeaveRequestDto>> CancelRequestAsync(Guid id, Guid employeeId)
    {
        var leave = await _unitOfWork.LeaveRequests.GetWithDetailsAsync(id);
        if (leave == null) return Result<LeaveRequestDto>.Failure("Leave request not found");
        if (leave.EmployeeId != employeeId) return Result<LeaveRequestDto>.Failure("Not authorized");

        if (leave.Status == LeaveStatus.Approved)
        {
            var balance = await _unitOfWork.LeaveBalances.GetByEmployeeTypeAndYearAsync(leave.EmployeeId, leave.Type, leave.StartDate.Year);
            if (balance != null) balance.UsedDays -= leave.Days;
        }

        leave.Status = LeaveStatus.Cancelled;
        await _unitOfWork.SaveChangesAsync();
        return Result<LeaveRequestDto>.Success(MapToDto(leave));
    }

    public async Task<Result<List<LeaveBalanceDto>>> GetBalanceAsync(Guid employeeId, int year)
    {
        var balances = await _unitOfWork.LeaveBalances.GetByEmployeeAndYearAsync(employeeId, year);
        var pending = await _unitOfWork.LeaveRequests.GetByEmployeeAsync(employeeId);
        var pendingByType = pending.Where(l => l.Status == LeaveStatus.Pending && l.StartDate.Year == year)
            .GroupBy(l => l.Type).ToDictionary(g => g.Key, g => g.Sum(l => l.Days));

        return Result<List<LeaveBalanceDto>>.Success(balances.Select(b => new LeaveBalanceDto
        {
            Id = b.Id, Type = b.LeaveType.ToString().ToLower(), TypeDisplay = FormatLeaveType(b.LeaveType),
            TotalDays = b.TotalDays, UsedDays = b.UsedDays, CarryForward = b.CarryForward, Year = b.Year,
            PendingDays = pendingByType.TryGetValue(b.LeaveType, out var pd) ? pd : 0,
            AvailableDays = b.RemainingDays - (pendingByType.TryGetValue(b.LeaveType, out var pd2) ? pd2 : 0)
        }).ToList());
    }

    public async Task<Result<List<LeaveConfigurationDto>>> GetConfigurationsAsync()
    {
        var configs = await _unitOfWork.LeaveConfigurations.GetAllWithDetailsAsync();
        return Result<List<LeaveConfigurationDto>>.Success(configs.Select(c => new LeaveConfigurationDto
        {
            Id = c.Id, LeaveType = c.LeaveType.ToString().ToLower(), LeaveTypeDisplay = FormatLeaveType(c.LeaveType),
            MaxDaysPerYear = c.MaxDaysPerYear, CarryForwardDays = c.CarryForwardDays,
            MinServiceDaysRequired = c.MinServiceDaysRequired, RequiresApproval = c.RequiresApproval,
            ApplicableStatuses = c.ApplicableStatuses.Select(s => s.Status.ToString().ToLower()).ToList()
        }).ToList());
    }

    public async Task<Result<LeaveConfigurationDto>> UpdateConfigurationAsync(Guid id, UpdateLeaveConfigurationRequest request)
    {
        var config = await _unitOfWork.LeaveConfigurations.GetByIdAsync(id);
        if (config == null) return Result<LeaveConfigurationDto>.Failure("Configuration not found");

        if (request.MaxDaysPerYear.HasValue) config.MaxDaysPerYear = request.MaxDaysPerYear.Value;
        if (request.CarryForwardDays.HasValue) config.CarryForwardDays = request.CarryForwardDays.Value;
        if (request.RequiresApproval.HasValue) config.RequiresApproval = request.RequiresApproval.Value;

        await _unitOfWork.SaveChangesAsync();
        var updated = await _unitOfWork.LeaveConfigurations.GetWithDetailsAsync(id);
        return Result<LeaveConfigurationDto>.Success(new LeaveConfigurationDto
        {
            Id = updated!.Id, LeaveType = updated.LeaveType.ToString().ToLower(),
            MaxDaysPerYear = updated.MaxDaysPerYear, CarryForwardDays = updated.CarryForwardDays,
            MinServiceDaysRequired = updated.MinServiceDaysRequired, RequiresApproval = updated.RequiresApproval
        });
    }

    public async Task<Result<PagedResult<LeaveRequestDto>>> GetPendingApprovalsAsync(Guid currentUserId, bool isAdmin, int page, int pageSize)
    {
        // Admins see all pending requests; managers see only their team's pending requests.
        var pending = isAdmin
            ? await _unitOfWork.LeaveRequests.GetByStatusAsync(LeaveStatus.Pending)
            : await _unitOfWork.LeaveRequests.GetPendingForManagerByIdAsync(currentUserId);
        var total = pending.Count();
        var items = pending.OrderByDescending(l => l.CreatedAt)
            .Skip((page - 1) * pageSize).Take(pageSize).Select(MapToDto).ToList();

        return Result<PagedResult<LeaveRequestDto>>.Success(new PagedResult<LeaveRequestDto>
        { Items = items, TotalCount = total, Page = page, PageSize = pageSize });
    }

    public async Task<Result<LeaveReportDto>> GetReportAsync(DateOnly startDate, DateOnly endDate, string? department, string? leaveType, Guid? employeeId)
    {
        var leaves = await _unitOfWork.LeaveRequests.GetAllWithDetailsAsync();
        var query = leaves.Where(l => l.StartDate >= startDate && l.EndDate <= endDate);

        if (!string.IsNullOrEmpty(department))
            query = query.Where(l => l.Employee?.Department == department);
        if (!string.IsNullOrEmpty(leaveType) && Enum.TryParse<LeaveType>(leaveType, true, out var lt))
            query = query.Where(l => l.Type == lt);
        if (employeeId.HasValue)
            query = query.Where(l => l.EmployeeId == employeeId.Value);

        var list = query.ToList();
        return Result<LeaveReportDto>.Success(new LeaveReportDto
        {
            StartDate = startDate, EndDate = endDate,
            TotalRequests = list.Count,
            ApprovedRequests = list.Count(l => l.Status == LeaveStatus.Approved),
            PendingRequests = list.Count(l => l.Status == LeaveStatus.Pending),
            RejectedRequests = list.Count(l => l.Status == LeaveStatus.Rejected),
            ByType = list.GroupBy(l => l.Type).Select(g => new LeaveTypeSummary
            { Type = g.Key.ToString().ToLower(), RequestCount = g.Count(), TotalDays = g.Sum(l => l.Days) }).ToList()
        });
    }

    private static string FormatLeaveType(LeaveType type) => type switch
    {
        LeaveType.Privilege => "Privilege Leave",
        LeaveType.Optional => "Optional Leave",
        LeaveType.Paternity => "Paternity Leave",
        LeaveType.Maternity => "Maternity Leave",
        LeaveType.Bereavement => "Bereavement Leave",
        LeaveType.Compensation => "Compensation Off",
        LeaveType.LossOfPay => "Loss of Pay",
        _ => type.ToString()
    };

    private static LeaveRequestDto MapToDto(LeaveRequest l) => new()
    {
        Id = l.Id, EmployeeId = l.EmployeeId, EmployeeName = l.Employee?.Name,
        EmployeeCode = l.Employee?.EmployeeId, Department = l.Employee?.Department,
        Type = l.Type.ToString().ToLower(), StartDate = l.StartDate.ToString("yyyy-MM-dd"),
        EndDate = l.EndDate.ToString("yyyy-MM-dd"), Days = l.Days, Reason = l.Reason,
        Status = l.Status.ToString().ToLower(), ApprovedBy = l.ApprovedBy?.Name,
        ApprovedById = l.ApprovedById, ApprovedDate = l.ApprovedAt?.ToString("yyyy-MM-dd"),
        CreatedDate = l.CreatedAt.ToString("yyyy-MM-dd"), Comments = l.Comments,
        RejectionReason = l.RejectionReason, CopiedTo = l.CopiedTo?.Select(c => c.CopiedToName).ToList()
    };
}

public class ShiftService : IShiftService
{
    private readonly IUnitOfWork _unitOfWork;
    public ShiftService(IUnitOfWork unitOfWork) { _unitOfWork = unitOfWork; }

    public async Task<Result<List<ShiftDto>>> GetAllAsync()
    {
        var shifts = await _unitOfWork.Shifts.GetAllWithDetailsAsync();
        return Result<List<ShiftDto>>.Success(shifts.Select(MapToDto).ToList());
    }

    public async Task<Result<ShiftDto>> GetByIdAsync(Guid id)
    {
        var s = await _unitOfWork.Shifts.GetWithDetailsAsync(id);
        return s == null ? Result<ShiftDto>.Failure("Shift not found") : Result<ShiftDto>.Success(MapToDto(s));
    }

    public async Task<Result<ShiftDto>> CreateAsync(CreateShiftRequest request)
    {
        var shift = new Shift
        {
            Name = request.Name,
            StartTime = TimeOnly.Parse(request.StartTime),
            EndTime = TimeOnly.Parse(request.EndTime),
            BreakDuration = request.BreakDuration,
            TimeZone = request.TimeZone,
            IsOvernight = request.IsOvernight
        };
        await _unitOfWork.Shifts.AddAsync(shift);
        await _unitOfWork.SaveChangesAsync();
        return Result<ShiftDto>.Success(MapToDto(shift));
    }

    public async Task<Result<ShiftDto>> UpdateAsync(Guid id, UpdateShiftRequest request)
    {
        var shift = await _unitOfWork.Shifts.GetByIdAsync(id);
        if (shift == null) return Result<ShiftDto>.Failure("Shift not found");
        if (request.Name != null) shift.Name = request.Name;
        if (request.StartTime != null) shift.StartTime = TimeOnly.Parse(request.StartTime);
        if (request.EndTime != null) shift.EndTime = TimeOnly.Parse(request.EndTime);
        if (request.BreakDuration.HasValue) shift.BreakDuration = request.BreakDuration.Value;
        if (request.IsOvernight.HasValue) shift.IsOvernight = request.IsOvernight.Value;
        await _unitOfWork.SaveChangesAsync();
        return Result<ShiftDto>.Success(MapToDto(shift));
    }

    public async Task<Result> DeleteAsync(Guid id)
    {
        var shift = await _unitOfWork.Shifts.GetByIdAsync(id);
        if (shift == null) return Result.Failure("Shift not found");
        _unitOfWork.Shifts.Remove(shift);
        await _unitOfWork.SaveChangesAsync();
        return Result.Success();
    }

    private static ShiftDto MapToDto(Shift s) => new()
    {
        Id = s.Id, Name = s.Name, StartTime = s.StartTime.ToString("HH:mm"),
        EndTime = s.EndTime.ToString("HH:mm"), BreakDuration = s.BreakDuration,
        TimeZone = s.TimeZone, IsOvernight = s.IsOvernight,
        ApplicableGroups = s.ApplicableGroups?.Select(g => g.GroupName).ToList() ?? new(),
        ApplicableStatuses = s.ApplicableStatuses?.Select(st => st.Status.ToString().ToLower()).ToList() ?? new()
    };
}

public class HolidayService : IHolidayService
{
    private readonly IUnitOfWork _unitOfWork;
    public HolidayService(IUnitOfWork unitOfWork) { _unitOfWork = unitOfWork; }

    public async Task<Result<List<HolidayDto>>> GetAllAsync(int year, string? office)
    {
        var holidays = await _unitOfWork.Holidays.GetByYearAsync(year);
        if (!string.IsNullOrEmpty(office))
            holidays = holidays.Where(h => !h.ApplicableOffices.Any() || h.ApplicableOffices.Any(o => o.Office == office));
        return Result<List<HolidayDto>>.Success(holidays.Select(MapToDto).ToList());
    }

    public async Task<Result<HolidayDto>> GetByIdAsync(Guid id)
    {
        var h = await _unitOfWork.Holidays.GetWithDetailsAsync(id);
        return h == null ? Result<HolidayDto>.Failure("Holiday not found") : Result<HolidayDto>.Success(MapToDto(h));
    }

    public async Task<Result<HolidayDto>> CreateAsync(CreateHolidayRequest request)
    {
        var holiday = new Holiday
        {
            Name = request.Name, Date = DateOnly.Parse(request.Date),
            Type = Enum.TryParse<HolidayType>(request.Type, true, out var t) ? t : HolidayType.Public
        };
        await _unitOfWork.Holidays.AddAsync(holiday);
        await _unitOfWork.SaveChangesAsync();
        return Result<HolidayDto>.Success(MapToDto(holiday));
    }

    public async Task<Result<HolidayDto>> UpdateAsync(Guid id, UpdateHolidayRequest request)
    {
        var holiday = await _unitOfWork.Holidays.GetByIdAsync(id);
        if (holiday == null) return Result<HolidayDto>.Failure("Holiday not found");
        if (request.Name != null) holiday.Name = request.Name;
        if (request.Date != null) holiday.Date = DateOnly.Parse(request.Date);
        if (request.Type != null && Enum.TryParse<HolidayType>(request.Type, true, out var t)) holiday.Type = t;
        await _unitOfWork.SaveChangesAsync();
        return Result<HolidayDto>.Success(MapToDto(holiday));
    }

    public async Task<Result> DeleteAsync(Guid id)
    {
        var holiday = await _unitOfWork.Holidays.GetByIdAsync(id);
        if (holiday == null) return Result.Failure("Holiday not found");
        _unitOfWork.Holidays.Remove(holiday);
        await _unitOfWork.SaveChangesAsync();
        return Result.Success();
    }

    public async Task<Result<List<HolidayDto>>> GetUpcomingAsync(int count)
    {
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var holidays = await _unitOfWork.Holidays.GetByYearAsync(today.Year);
        var upcoming = holidays.Where(h => h.Date >= today).OrderBy(h => h.Date).Take(count);
        return Result<List<HolidayDto>>.Success(upcoming.Select(MapToDto).ToList());
    }

    private static HolidayDto MapToDto(Holiday h) => new()
    {
        Id = h.Id, Name = h.Name, Date = h.Date.ToString("yyyy-MM-dd"),
        Type = h.Type.ToString().ToLower(),
        ApplicableGroups = h.ApplicableGroups?.Select(g => g.GroupName).ToList() ?? new(),
        ApplicableOffices = h.ApplicableOffices?.Select(o => o.Office).ToList() ?? new()
    };
}

public class NotificationService : INotificationService
{
    private readonly IUnitOfWork _unitOfWork;
    public NotificationService(IUnitOfWork unitOfWork) { _unitOfWork = unitOfWork; }

    public async Task<Result<PagedResult<NotificationDto>>> GetUserNotificationsAsync(Guid userId, string? category, bool? isRead, int page, int pageSize)
    {
        var notifications = await _unitOfWork.Notifications.GetByUserAsync(userId);
        var query = notifications.AsQueryable();
        if (isRead.HasValue) query = query.Where(n => n.IsRead == isRead.Value);
        var total = query.Count();
        var items = query.OrderByDescending(n => n.CreatedAt)
            .Skip((page - 1) * pageSize).Take(pageSize).Select(MapToDto).ToList();

        return Result<PagedResult<NotificationDto>>.Success(new PagedResult<NotificationDto>
        { Items = items, TotalCount = total, Page = page, PageSize = pageSize });
    }

    public async Task<Result<int>> GetUnreadCountAsync(Guid userId)
    {
        var count = await _unitOfWork.Notifications.GetUnreadCountAsync(userId);
        return Result<int>.Success(count);
    }

    public async Task<Result> MarkAsReadAsync(Guid id, Guid userId)
    {
        await _unitOfWork.Notifications.MarkAsReadAsync(id);
        await _unitOfWork.SaveChangesAsync();
        return Result.Success();
    }

    public async Task<Result> MarkAllAsReadAsync(Guid userId)
    {
        await _unitOfWork.Notifications.MarkAllAsReadAsync(userId);
        await _unitOfWork.SaveChangesAsync();
        return Result.Success();
    }

    public async Task<Result> DeleteAsync(Guid id, Guid userId)
    {
        var notification = await _unitOfWork.Notifications.GetByIdAsync(id);
        if (notification == null) return Result.Failure("Notification not found");
        if (notification.UserId != userId) return Result.Failure("Not authorized");
        _unitOfWork.Notifications.Remove(notification);
        await _unitOfWork.SaveChangesAsync();
        return Result.Success();
    }

    public async Task<Result<NotificationPreferencesDto>> GetPreferencesAsync(Guid userId)
    {
        var prefs = await _unitOfWork.NotificationPreferences.GetByEmployeeAsync(userId);
        return Result<NotificationPreferencesDto>.Success(new NotificationPreferencesDto
        {
            InApp = prefs?.InAppNotifications ?? true, Email = prefs?.EmailNotifications ?? true, MsTeams = prefs?.TeamsNotifications ?? false
        });
    }

    public async Task<Result<NotificationPreferencesDto>> UpdatePreferencesAsync(Guid userId, UpdateNotificationPreferencesRequest request)
    {
        var prefs = await _unitOfWork.NotificationPreferences.GetByEmployeeAsync(userId);
        if (prefs == null)
        {
            prefs = new NotificationPreference { EmployeeId = userId };
            await _unitOfWork.NotificationPreferences.AddAsync(prefs);
        }
        if (request.InApp.HasValue) prefs.InAppNotifications = request.InApp.Value;
        if (request.Email.HasValue) prefs.EmailNotifications = request.Email.Value;
        if (request.MsTeams.HasValue) prefs.TeamsNotifications = request.MsTeams.Value;
        await _unitOfWork.SaveChangesAsync();
        return await GetPreferencesAsync(userId);
    }

    public async Task SendAsync(Guid userId, string title, string message, string type, string? category = null)
    {
        var notification = new Notification
        {
            UserId = userId, Title = title, Message = message,
            Type = Enum.TryParse<NotificationType>(type, true, out var t) ? t : NotificationType.Info
        };
        await _unitOfWork.Notifications.AddAsync(notification);
        await _unitOfWork.SaveChangesAsync();
    }

    private static NotificationDto MapToDto(Notification n) => new()
    {
        Id = n.Id, Title = n.Title, Message = n.Message, Type = n.Type.ToString().ToLower(),
        Timestamp = n.CreatedAt.ToString("o"), IsRead = n.IsRead,
        Channel = n.Channel.ToString().ToLower(), Category = n.Category?.ToString().ToLower()
    };
}

public class AuditService : IAuditService
{
    private readonly IUnitOfWork _unitOfWork;
    public AuditService(IUnitOfWork unitOfWork) { _unitOfWork = unitOfWork; }

    public async Task<Result<PagedResult<AuditLogDto>>> GetLogsAsync(
        string? entity, string? action, Guid? entityId, Guid? changedBy,
        DateTime? startDate, DateTime? endDate, int page, int pageSize)
    {
        var logs = await _unitOfWork.AuditLogs.GetRecentAsync(1000);
        var query = logs.AsQueryable();

        if (!string.IsNullOrEmpty(entity) && Enum.TryParse<AuditEntity>(entity, true, out var e))
            query = query.Where(l => l.Entity == e);
        if (!string.IsNullOrEmpty(action) && Enum.TryParse<AuditAction>(action, true, out var a))
            query = query.Where(l => l.Action == a);
        if (entityId.HasValue)
            query = query.Where(l => l.EntityId == entityId.Value.ToString());
        if (changedBy.HasValue)
            query = query.Where(l => l.ChangedById == changedBy.Value);

        var total = query.Count();
        var items = query.OrderByDescending(l => l.CreatedAt)
            .Skip((page - 1) * pageSize).Take(pageSize).Select(MapToDto).ToList();

        return Result<PagedResult<AuditLogDto>>.Success(new PagedResult<AuditLogDto>
        { Items = items, TotalCount = total, Page = page, PageSize = pageSize });
    }

    public async Task<Result<AuditLogDto>> GetByIdAsync(Guid id)
    {
        var log = await _unitOfWork.AuditLogs.GetByIdAsync(id);
        return log == null ? Result<AuditLogDto>.Failure("Audit log not found") : Result<AuditLogDto>.Success(MapToDto(log));
    }

    public async Task<Result<List<AuditLogDto>>> GetEntityHistoryAsync(string entity, Guid entityId)
    {
        if (!Enum.TryParse<AuditEntity>(entity, true, out var e))
            return Result<List<AuditLogDto>>.Failure("Invalid entity type");
        var logs = await _unitOfWork.AuditLogs.GetByEntityAsync(e, entityId.ToString());
        return Result<List<AuditLogDto>>.Success(logs.Select(MapToDto).ToList());
    }

    public async Task LogAsync(string action, string entity, Guid entityId, Guid changedById, object? changes = null)
    {
        var log = new AuditLog
        {
            Action = Enum.TryParse<AuditAction>(action, true, out var a) ? a : AuditAction.Create,
            Entity = Enum.TryParse<AuditEntity>(entity, true, out var e) ? e : AuditEntity.Employee,
            EntityId = entityId.ToString(), ChangedById = changedById,
            Changes = JsonSerializer.Serialize(changes ?? new { })
        };
        await _unitOfWork.AuditLogs.AddAsync(log);
        await _unitOfWork.SaveChangesAsync();
    }

    private static AuditLogDto MapToDto(AuditLog a) => new()
    {
        Id = a.Id, Action = a.Action.ToString().ToLower(), Entity = a.Entity.ToString().ToLower(),
        EntityId = Guid.TryParse(a.EntityId, out var eid) ? eid : Guid.Empty,
        ChangedById = a.ChangedById, ChangedByName = a.ChangedBy?.Name,
        Timestamp = a.CreatedAt.ToString("o"),
        OldValues = string.IsNullOrEmpty(a.Changes) ? null : JsonSerializer.Deserialize<object>(a.Changes)
    };
}