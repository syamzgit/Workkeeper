using WorkKeeper.Core.Common;

namespace WorkKeeper.Core.Interfaces.Services;

public interface IShiftService
{
    Task<Result<List<ShiftDto>>> GetAllAsync();
    Task<Result<ShiftDto>> GetByIdAsync(Guid id);
    Task<Result<ShiftDto>> CreateAsync(CreateShiftRequest request);
    Task<Result<ShiftDto>> UpdateAsync(Guid id, UpdateShiftRequest request);
    Task<Result> DeleteAsync(Guid id);
}

public interface IHolidayService
{
    Task<Result<List<HolidayDto>>> GetAllAsync(int year, string? office);
    Task<Result<HolidayDto>> GetByIdAsync(Guid id);
    Task<Result<HolidayDto>> CreateAsync(CreateHolidayRequest request);
    Task<Result<HolidayDto>> UpdateAsync(Guid id, UpdateHolidayRequest request);
    Task<Result> DeleteAsync(Guid id);
    Task<Result<List<HolidayDto>>> GetUpcomingAsync(int count);
}

public interface INotificationService
{
    Task<Result<PagedResult<NotificationDto>>> GetUserNotificationsAsync(Guid userId, string? category, bool? isRead, int page, int pageSize);
    Task<Result<int>> GetUnreadCountAsync(Guid userId);
    Task<Result> MarkAsReadAsync(Guid id, Guid userId);
    Task<Result> MarkAllAsReadAsync(Guid userId);
    Task<Result> DeleteAsync(Guid id, Guid userId);
    Task<Result<NotificationPreferencesDto>> GetPreferencesAsync(Guid userId);
    Task<Result<NotificationPreferencesDto>> UpdatePreferencesAsync(Guid userId, UpdateNotificationPreferencesRequest request);
    Task SendAsync(Guid userId, string title, string message, string type, string? category = null);
}

public interface IAuditService
{
    Task<Result<PagedResult<AuditLogDto>>> GetLogsAsync(
        string? entity, string? action, Guid? entityId, Guid? changedBy,
        DateTime? startDate, DateTime? endDate, int page, int pageSize);
    Task<Result<AuditLogDto>> GetByIdAsync(Guid id);
    Task<Result<List<AuditLogDto>>> GetEntityHistoryAsync(string entity, Guid entityId);
    Task LogAsync(string action, string entity, Guid entityId, Guid changedById, object? changes = null);
}

// DTOs
public class ShiftDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string StartTime { get; set; } = string.Empty;
    public string EndTime { get; set; } = string.Empty;
    public int BreakDuration { get; set; }
    public string TimeZone { get; set; } = "IST";
    public bool IsOvernight { get; set; }
    public List<string> ApplicableGroups { get; set; } = new();
    public List<string> ApplicableStatuses { get; set; } = new();
}

public class CreateShiftRequest
{
    public string Name { get; set; } = string.Empty;
    public string StartTime { get; set; } = string.Empty;
    public string EndTime { get; set; } = string.Empty;
    public int BreakDuration { get; set; } = 60;
    public string TimeZone { get; set; } = "IST";
    public bool IsOvernight { get; set; }
    public List<string> ApplicableGroups { get; set; } = new();
    public List<string> ApplicableStatuses { get; set; } = new();
}

public class UpdateShiftRequest
{
    public string? Name { get; set; }
    public string? StartTime { get; set; }
    public string? EndTime { get; set; }
    public int? BreakDuration { get; set; }
    public bool? IsOvernight { get; set; }
    public List<string>? ApplicableGroups { get; set; }
    public List<string>? ApplicableStatuses { get; set; }
}

public class HolidayDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Date { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public List<string> ApplicableGroups { get; set; } = new();
    public List<string> ApplicableOffices { get; set; } = new();
}

public class CreateHolidayRequest
{
    public string Name { get; set; } = string.Empty;
    public string Date { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public List<string> ApplicableGroups { get; set; } = new();
    public List<string> ApplicableOffices { get; set; } = new();
}

public class UpdateHolidayRequest
{
    public string? Name { get; set; }
    public string? Date { get; set; }
    public string? Type { get; set; }
    public List<string>? ApplicableGroups { get; set; }
    public List<string>? ApplicableOffices { get; set; }
}

public class NotificationDto
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public string Timestamp { get; set; } = string.Empty;
    public bool IsRead { get; set; }
    public string? Channel { get; set; }
    public string? Category { get; set; }
    public string? ActionUrl { get; set; }
}

public class NotificationPreferencesDto
{
    public bool InApp { get; set; } = true;
    public bool Email { get; set; } = true;
    public bool MsTeams { get; set; } = false;
    public List<NotificationCategoryPreference> Categories { get; set; } = new();
}

public class NotificationCategoryPreference
{
    public string Category { get; set; } = string.Empty;
    public bool InApp { get; set; } = true;
    public bool Email { get; set; } = true;
    public bool MsTeams { get; set; } = false;
}

public class UpdateNotificationPreferencesRequest
{
    public bool? InApp { get; set; }
    public bool? Email { get; set; }
    public bool? MsTeams { get; set; }
    public List<NotificationCategoryPreference>? Categories { get; set; }
}

public class AuditLogDto
{
    public Guid Id { get; set; }
    public string Action { get; set; } = string.Empty;
    public string Entity { get; set; } = string.Empty;
    public Guid EntityId { get; set; }
    public Guid ChangedById { get; set; }
    public string? ChangedByName { get; set; }
    public object? OldValues { get; set; }
    public object? NewValues { get; set; }
    public string Timestamp { get; set; } = string.Empty;
}
