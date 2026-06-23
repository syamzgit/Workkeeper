using WorkKeeper.Core.Common;
using WorkKeeper.Core.Enums;

namespace WorkKeeper.Core.Entities;

public class LeaveRequest : AuditableEntity
{
    public Guid EmployeeId { get; set; }
    public LeaveType Type { get; set; }
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public decimal Days { get; set; }
    public string Reason { get; set; } = string.Empty;
    public LeaveStatus Status { get; set; } = LeaveStatus.Pending;
    public Guid? ApprovedById { get; set; }
    public DateTime? ApprovedAt { get; set; }
    public string? Comments { get; set; }
    public string? RejectionReason { get; set; }
    public string? WithdrawalReason { get; set; }

    // Navigation properties
    public Employee Employee { get; set; } = null!;
    public Employee? ApprovedBy { get; set; }
    public ICollection<LeaveRequestCopiedTo> CopiedTo { get; set; } = new List<LeaveRequestCopiedTo>();
}

public class LeaveRequestCopiedTo : BaseEntity
{
    public Guid LeaveRequestId { get; set; }
    public string CopiedToName { get; set; } = string.Empty;
    public LeaveRequest LeaveRequest { get; set; } = null!;
}
