using WorkKeeper.Core.Common;
using WorkKeeper.Core.Enums;

namespace WorkKeeper.Core.Entities;

public class Holiday : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public DateOnly Date { get; set; }
    public HolidayType Type { get; set; }

    // Navigation properties
    public ICollection<HolidayApplicableGroup> ApplicableGroups { get; set; } = new List<HolidayApplicableGroup>();
    public ICollection<HolidayApplicableOffice> ApplicableOffices { get; set; } = new List<HolidayApplicableOffice>();
}

public class HolidayApplicableGroup : BaseEntity
{
    public Guid HolidayId { get; set; }
    public string GroupName { get; set; } = string.Empty;
    public Holiday Holiday { get; set; } = null!;
}

public class HolidayApplicableOffice : BaseEntity
{
    public Guid HolidayId { get; set; }
    public string Office { get; set; } = string.Empty;
    public Holiday Holiday { get; set; } = null!;
}
