using WorkKeeper.Core.Common;
using WorkKeeper.Core.Enums;

namespace WorkKeeper.Core.Entities;

public class Notification : BaseEntity
{
    public Guid UserId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public NotificationType Type { get; set; }
    public NotificationChannel Channel { get; set; } = NotificationChannel.InApp;
    public NotificationCategory? Category { get; set; }
    public bool IsRead { get; set; }
    public string? ActionLabel { get; set; }
    public string? ActionUrl { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation property
    public Employee User { get; set; } = null!;
}
