using WorkKeeper.Core.Common;

namespace WorkKeeper.Core.Entities;

public class RefreshToken : BaseEntity
{
    public Guid EmployeeId { get; set; }
    public string Token { get; set; } = string.Empty;
    public DateTime ExpiresAt { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? RevokedAt { get; set; }
    public Guid? ReplacedById { get; set; }

    public bool IsExpired => DateTime.UtcNow >= ExpiresAt;
    public bool IsRevoked => RevokedAt != null;
    public bool IsActive => !IsRevoked && !IsExpired;

    // Navigation properties
    public Employee Employee { get; set; } = null!;
    public RefreshToken? ReplacedBy { get; set; }
}
