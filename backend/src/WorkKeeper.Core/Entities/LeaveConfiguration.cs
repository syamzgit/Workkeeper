using WorkKeeper.Core.Common;
using WorkKeeper.Core.Enums;

namespace WorkKeeper.Core.Entities;

public class LeaveConfiguration : AuditableEntity
{
    public LeaveType LeaveType { get; set; }
    public int MaxDaysPerYear { get; set; }
    public int CarryForwardDays { get; set; }
    public int MinServiceDaysRequired { get; set; }
    public bool RequiresApproval { get; set; } = true;
    public string? Description { get; set; }

    // Navigation properties
    public ICollection<LeaveConfigApplicableStatus> ApplicableStatuses { get; set; } = new List<LeaveConfigApplicableStatus>();
}

public class LeaveConfigApplicableStatus : BaseEntity
{
    public Guid LeaveConfigurationId { get; set; }
    public EmployeeStatus Status { get; set; }
    public LeaveConfiguration LeaveConfiguration { get; set; } = null!;
}
