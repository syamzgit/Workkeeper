using WorkKeeper.Core.Common;
using WorkKeeper.Core.Enums;

namespace WorkKeeper.Core.Entities;

public class AttendanceEntry : BaseEntity
{
    public Guid EmployeeId { get; set; }
    public DateOnly Date { get; set; }
    public TimeOnly Time { get; set; }
    public PunchType Type { get; set; }
    public AttendanceSource Source { get; set; } = AttendanceSource.Manual;
    public bool WorkingFromHome { get; set; }
    public Guid? ShiftId { get; set; }
    public string? Location { get; set; }
    public string? Gate { get; set; }
    public string? Remarks { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public Guid CreatedById { get; set; }

    // Navigation properties
    public Employee Employee { get; set; } = null!;
    public Employee CreatedBy { get; set; } = null!;
    public Shift? Shift { get; set; }
}
