using WorkKeeper.Core.Common;
using WorkKeeper.Core.Enums;

namespace WorkKeeper.Core.Entities;

public class AttendanceDaily : AuditableEntity
{
    public Guid EmployeeId { get; set; }
    public DateOnly Date { get; set; }
    public TimeOnly? FirstIn { get; set; }
    public TimeOnly? LastOut { get; set; }
    public AttendanceStatus Status { get; set; }
    public decimal WorkingHours { get; set; }
    public bool WorkingFromHome { get; set; }
    public AttendanceSource Source { get; set; }
    public Guid? ShiftId { get; set; }
    public string? Location { get; set; }
    public string? Notes { get; set; }

    // Navigation properties
    public Employee Employee { get; set; } = null!;
    public Shift? Shift { get; set; }
}
