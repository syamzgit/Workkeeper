using WorkKeeper.Core.Common;

namespace WorkKeeper.Core.Interfaces.Services;

public interface IEmployeeService
{
    Task<Result<PagedResult<UserDto>>> GetAllAsync(int page, int pageSize, string? search, string? department, string? status, string? role);
    Task<Result<UserDto>> GetByIdAsync(Guid id);
    Task<Result<UserDto>> CreateAsync(CreateEmployeeRequest request);
    Task<Result<UserDto>> UpdateAsync(Guid id, UpdateEmployeeRequest request);
    Task<Result> DeleteAsync(Guid id);
    Task<Result<EmployeeProfileDto>> GetProfileAsync(Guid id);
    Task<Result<EmployeeProfileDto>> UpdateProfileAsync(Guid id, UpdateProfileRequest request);
    Task<Result<List<ManagerDto>>> GetManagersAsync();
    Task<Result<List<string>>> GetDepartmentsAsync();
}

public class UserDto
{
    public Guid Id { get; set; }
    public string EmployeeId { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Avatar { get; set; }
    public string Department { get; set; } = string.Empty;
    public string Designation { get; set; } = string.Empty;
    public string? ReportingManager { get; set; }
    public string? Group { get; set; }
    public string? Office { get; set; }
    public string? Team { get; set; }
    public string Status { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public string JoinDate { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public int YearsOfExperience { get; set; }
    public string? ShiftId { get; set; }
    public string CreatedDate { get; set; } = string.Empty;
}

public class EmployeeProfileDto
{
    public Guid Id { get; set; }
    public string EmployeeId { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Department { get; set; } = string.Empty;
    public string Designation { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string JoinDate { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public string? Office { get; set; }
    public string? Team { get; set; }
    public int YearsOfExperience { get; set; }
    public int TotalExperience { get; set; }
    public int OrganizationExperience { get; set; }
    public string? ContractType { get; set; }
    public string? ReportingManager { get; set; }
    public List<EducationDto>? Education { get; set; }
    public List<string>? Skills { get; set; }
    public List<DocumentDto>? Documents { get; set; }
}

public class EducationDto
{
    public string Degree { get; set; } = string.Empty;
    public string Institution { get; set; } = string.Empty;
    public string Year { get; set; } = string.Empty;
}

public class DocumentDto
{
    public string Name { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public string Url { get; set; } = string.Empty;
}

public class ManagerDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Department { get; set; } = string.Empty;
}

public class CreateEmployeeRequest
{
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Password { get; set; }
    public string? Phone { get; set; }
    public string Department { get; set; } = string.Empty;
    public string Designation { get; set; } = string.Empty;
    public string? GroupName { get; set; }
    public string? Office { get; set; }
    public string? Team { get; set; }
    public string JoinDate { get; set; } = string.Empty;
    public string? ReportingManagerId { get; set; }
    public string? ShiftId { get; set; }
    public string Role { get; set; } = "Employee";
    public string Status { get; set; } = "Active";
}

public class UpdateEmployeeRequest
{
    public string? Name { get; set; }
    public string? Phone { get; set; }
    public string? Department { get; set; }
    public string? Designation { get; set; }
    public string? GroupName { get; set; }
    public string? Office { get; set; }
    public string? Team { get; set; }
    public string? Status { get; set; }
    public string? Role { get; set; }
    public string? ReportingManagerId { get; set; }
    public string? ShiftId { get; set; }
}

public class UpdateProfileRequest
{
    public string? Phone { get; set; }
    public List<EducationDto>? Education { get; set; }
    public List<string>? Skills { get; set; }
}

public class PagedResult<T>
{
    public List<T> Items { get; set; } = new();
    public int TotalCount { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
    public int TotalPages => (int)Math.Ceiling(TotalCount / (double)PageSize);
}
