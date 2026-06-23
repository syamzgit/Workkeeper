using WorkKeeper.Core.Common;
using WorkKeeper.Core.Enums;

namespace WorkKeeper.Core.Entities;

public class Shift : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public TimeOnly StartTime { get; set; }
    public TimeOnly EndTime { get; set; }
    public int BreakDuration { get; set; } = 60; // minutes
    public string TimeZone { get; set; } = "IST";
    public bool IsOvernight { get; set; }

    // Navigation properties
    public ICollection<ShiftApplicableGroup> ApplicableGroups { get; set; } = new List<ShiftApplicableGroup>();
    public ICollection<ShiftApplicableStatus> ApplicableStatuses { get; set; } = new List<ShiftApplicableStatus>();
    public ICollection<Employee> Employees { get; set; } = new List<Employee>();
}

public class ShiftApplicableGroup : BaseEntity
{
    public Guid ShiftId { get; set; }
    public string GroupName { get; set; } = string.Empty;
    public Shift Shift { get; set; } = null!;
}

public class ShiftApplicableStatus : BaseEntity
{
    public Guid ShiftId { get; set; }
    public EmployeeStatus Status { get; set; }
    public Shift Shift { get; set; } = null!;
}
