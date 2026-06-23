using WorkKeeper.Core.Common;
using WorkKeeper.Core.Enums;

namespace WorkKeeper.Core.Entities;

public class Employee : AuditableEntity
{
    public string EmployeeId { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? PersonalEmail { get; set; }
    public string PasswordHash { get; set; } = string.Empty;
    public string? AvatarUrl { get; set; }
    public string Phone { get; set; } = string.Empty;
    public string? AlternatePhone { get; set; }
    public DateOnly? DateOfBirth { get; set; }
    public string? Address { get; set; }

    // Professional info
    public string Department { get; set; } = string.Empty;
    public string Designation { get; set; } = string.Empty;
    public Guid? ReportingManagerId { get; set; }
    public Guid? LineManagerId { get; set; }
    public string GroupName { get; set; } = string.Empty;
    public string Office { get; set; } = string.Empty;
    public string Team { get; set; } = string.Empty;
    public string TimeZone { get; set; } = "IST";

    // Experience
    public int YearsOfExperience { get; set; }
    public int? TotalExperience { get; set; }
    public int? OrganizationExperience { get; set; }

    // Employment details
    public DateOnly JoinDate { get; set; }
    public EmployeeStatus Status { get; set; } = EmployeeStatus.Active;
    public UserRole Role { get; set; } = UserRole.Employee;
    public Guid? ShiftId { get; set; }
    public DateOnly? ProbationEndDate { get; set; }
    public bool IsTrainee { get; set; }
    public ContractType ContractType { get; set; } = ContractType.FullTime;

    // Profile completion
    public ProfileCompletionStatus ProfileCompletionStatus { get; set; } = ProfileCompletionStatus.Incomplete;
    public DateTime? ProfileCompletedAt { get; set; }

    // Navigation properties
    public Employee? ReportingManager { get; set; }
    public Employee? LineManager { get; set; }
    public Shift? Shift { get; set; }
    public ICollection<Employee> DirectReports { get; set; } = new List<Employee>();
    public ICollection<AttendanceEntry> AttendanceEntries { get; set; } = new List<AttendanceEntry>();
    public ICollection<AttendanceDaily> AttendanceDailies { get; set; } = new List<AttendanceDaily>();
    public ICollection<LeaveRequest> LeaveRequests { get; set; } = new List<LeaveRequest>();
    public ICollection<LeaveBalance> LeaveBalances { get; set; } = new List<LeaveBalance>();
    public ICollection<Notification> Notifications { get; set; } = new List<Notification>();
    public NotificationPreference? NotificationPreference { get; set; }
    public ICollection<RefreshToken> RefreshTokens { get; set; } = new List<RefreshToken>();
}
