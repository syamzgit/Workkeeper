using WorkKeeper.Core.Common;

namespace WorkKeeper.Core.Entities;

public class NotificationPreference : AuditableEntity
{
    public Guid EmployeeId { get; set; }
    public string PreferredEmail { get; set; } = string.Empty;
    public bool InAppNotifications { get; set; } = true;
    public bool EmailNotifications { get; set; } = true;
    public bool TeamsNotifications { get; set; } = true;
    public bool AlertMissingAttendance { get; set; } = true;
    public bool AlertLeaveApprovalStatus { get; set; } = true;
    public bool AlertAttendanceUpdates { get; set; } = true;
    public bool AlertAdministratorNotices { get; set; } = true;
    public bool AlertLeaveReminders { get; set; } = true;

    // Navigation property
    public Employee Employee { get; set; } = null!;
}
