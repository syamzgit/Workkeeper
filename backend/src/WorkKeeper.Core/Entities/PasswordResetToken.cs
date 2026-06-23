using WorkKeeper.Core.Common;

namespace WorkKeeper.Core.Entities;

/// <summary>
/// A single-use, time-limited password reset token. Only the SHA-256 hash of the
/// raw token is persisted — the raw value is delivered to the employee by email and
/// never stored, so a database leak cannot be used to reset passwords.
/// </summary>
public class PasswordResetToken : BaseEntity
{
    public Guid EmployeeId { get; set; }
    public string TokenHash { get; set; } = string.Empty;
    public DateTime ExpiresAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UsedAt { get; set; }

    public bool IsUsed => UsedAt != null;
    public bool IsExpired => DateTime.UtcNow >= ExpiresAt;
    public bool IsActive => !IsUsed && !IsExpired;

    // Navigation
    public Employee Employee { get; set; } = null!;
}
