using WorkKeeper.Core.Common;
using WorkKeeper.Core.Enums;

namespace WorkKeeper.Core.Entities;

public class AuditLog : BaseEntity
{
    public AuditAction Action { get; set; }
    public AuditEntity Entity { get; set; }
    public string EntityId { get; set; } = string.Empty;
    public Guid ChangedById { get; set; }
    public string Changes { get; set; } = "{}"; // JSON string
    public string? IpAddress { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation property
    public Employee ChangedBy { get; set; } = null!;
}
