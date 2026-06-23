using WorkKeeper.Core.Common;
using WorkKeeper.Core.Enums;

namespace WorkKeeper.Core.Entities;

public class LeaveBalance : AuditableEntity
{
    public Guid EmployeeId { get; set; }
    public LeaveType LeaveType { get; set; }
    public int Year { get; set; }
    public decimal TotalDays { get; set; }
    public decimal UsedDays { get; set; }
    public decimal CarryForward { get; set; }

    public decimal RemainingDays => TotalDays + CarryForward - UsedDays;

    // Navigation property
    public Employee Employee { get; set; } = null!;
}
