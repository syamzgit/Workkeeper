using Microsoft.EntityFrameworkCore;
using WorkKeeper.Core.Entities;
using WorkKeeper.Core.Enums;
using WorkKeeper.Core.Interfaces.Repositories;
using WorkKeeper.Infrastructure.Data;

namespace WorkKeeper.Infrastructure.Repositories;

public class AttendanceEntryRepository : Repository<AttendanceEntry>, IAttendanceEntryRepository
{
    public AttendanceEntryRepository(WorkKeeperDbContext context) : base(context) { }

    public async Task<IEnumerable<AttendanceEntry>> GetByEmployeeAndDateAsync(Guid employeeId, DateOnly date)
    {
        return await _dbSet.Where(a => a.EmployeeId == employeeId && a.Date == date)
            .OrderBy(a => a.Time).ToListAsync();
    }

    public async Task<IEnumerable<AttendanceEntry>> GetByEmployeeAndDateRangeAsync(Guid employeeId, DateOnly startDate, DateOnly endDate)
    {
        return await _dbSet.Where(a => a.EmployeeId == employeeId && a.Date >= startDate && a.Date <= endDate)
            .OrderBy(a => a.Date).ThenBy(a => a.Time).ToListAsync();
    }

    public async Task<IEnumerable<AttendanceEntry>> GetByDateAsync(DateOnly date)
    {
        return await _dbSet.Where(a => a.Date == date).Include(a => a.Employee).ToListAsync();
    }

    public async Task<IEnumerable<AttendanceEntry>> GetAllWithEmployeeAsync(DateOnly? startDate, DateOnly? endDate, Guid? employeeId)
    {
        var query = _dbSet.Include(a => a.Employee).AsQueryable();
        if (startDate.HasValue) query = query.Where(a => a.Date >= startDate.Value);
        if (endDate.HasValue) query = query.Where(a => a.Date <= endDate.Value);
        if (employeeId.HasValue) query = query.Where(a => a.EmployeeId == employeeId.Value);
        return await query.OrderBy(a => a.Date).ThenBy(a => a.Time).ToListAsync();
    }
}

public class AttendanceDailyRepository : Repository<AttendanceDaily>, IAttendanceDailyRepository
{
    public AttendanceDailyRepository(WorkKeeperDbContext context) : base(context) { }

    public async Task<AttendanceDaily?> GetByEmployeeAndDateAsync(Guid employeeId, DateOnly date)
    {
        return await _dbSet.FirstOrDefaultAsync(a => a.EmployeeId == employeeId && a.Date == date);
    }

    public async Task<IEnumerable<AttendanceDaily>> GetByEmployeeAndDateRangeAsync(Guid employeeId, DateOnly startDate, DateOnly endDate)
    {
        return await _dbSet.Where(a => a.EmployeeId == employeeId && a.Date >= startDate && a.Date <= endDate)
            .OrderBy(a => a.Date).ToListAsync();
    }

    public async Task<IEnumerable<AttendanceDaily>> GetByDateAsync(DateOnly date)
    {
        return await _dbSet.Where(a => a.Date == date).Include(a => a.Employee).ToListAsync();
    }

    public async Task<IEnumerable<AttendanceDaily>> GetByDateRangeAsync(DateOnly startDate, DateOnly endDate)
    {
        return await _dbSet.Where(a => a.Date >= startDate && a.Date <= endDate)
            .Include(a => a.Employee).ToListAsync();
    }
}

public class LeaveRequestRepository : Repository<LeaveRequest>, ILeaveRequestRepository
{
    public LeaveRequestRepository(WorkKeeperDbContext context) : base(context) { }

    public async Task<IEnumerable<LeaveRequest>> GetByEmployeeAsync(Guid employeeId)
    {
        return await _dbSet.Where(l => l.EmployeeId == employeeId)
            .Include(l => l.CopiedTo)
            .Include(l => l.Employee)
            .Include(l => l.ApprovedBy)
            .OrderByDescending(l => l.CreatedAt).ToListAsync();
    }

    public async Task<IEnumerable<LeaveRequest>> GetByStatusAsync(LeaveStatus status)
    {
        return await _dbSet.Where(l => l.Status == status)
            .Include(l => l.Employee).OrderByDescending(l => l.CreatedAt).ToListAsync();
    }

    public async Task<IEnumerable<LeaveRequest>> GetPendingForManagerAsync(string managerName)
    {
        return await _dbSet.Where(l => l.Status == LeaveStatus.Pending)
            .Include(l => l.Employee)
            .Where(l => l.Employee.ReportingManager != null && l.Employee.ReportingManager.Name == managerName)
            .ToListAsync();
    }

    // Requests the given user is allowed to see: their own, plus those of anyone who
    // reports to them (reporting OR line manager). This is what powers a manager's
    // "Team Leaves" / approvals view.
    public async Task<IEnumerable<LeaveRequest>> GetVisibleToUserAsync(Guid userId)
    {
        return await _dbSet
            .Include(l => l.Employee)
            .Include(l => l.ApprovedBy)
            .Include(l => l.CopiedTo)
            .Where(l => l.EmployeeId == userId
                        || l.Employee.ReportingManagerId == userId
                        || l.Employee.LineManagerId == userId)
            .OrderByDescending(l => l.CreatedAt)
            .ToListAsync();
    }

    public async Task<IEnumerable<LeaveRequest>> GetPendingForManagerByIdAsync(Guid managerId)
    {
        return await _dbSet
            .Include(l => l.Employee)
            .Where(l => l.Status == LeaveStatus.Pending
                        && (l.Employee.ReportingManagerId == managerId || l.Employee.LineManagerId == managerId))
            .OrderByDescending(l => l.CreatedAt)
            .ToListAsync();
    }

    public async Task<IEnumerable<LeaveRequest>> GetApprovedByEmployeeAndYearAsync(Guid employeeId, int year)
    {
        return await _dbSet.Where(l => l.EmployeeId == employeeId && l.Status == LeaveStatus.Approved &&
            l.StartDate.Year == year).ToListAsync();
    }

    public async Task<IEnumerable<LeaveRequest>> GetByDateRangeAsync(DateOnly startDate, DateOnly endDate)
    {
        return await _dbSet.Where(l => l.StartDate <= endDate && l.EndDate >= startDate)
            .Include(l => l.Employee).ToListAsync();
    }

    public async Task<LeaveRequest?> GetWithDetailsAsync(Guid id)
    {
        return await _dbSet.Include(l => l.Employee).Include(l => l.ApprovedBy)
            .Include(l => l.CopiedTo).FirstOrDefaultAsync(l => l.Id == id);
    }

    public async Task<IEnumerable<LeaveRequest>> GetAllWithDetailsAsync()
    {
        return await _dbSet.Include(l => l.Employee).Include(l => l.ApprovedBy)
            .Include(l => l.CopiedTo).OrderByDescending(l => l.CreatedAt).ToListAsync();
    }
}

public class LeaveBalanceRepository : Repository<LeaveBalance>, ILeaveBalanceRepository
{
    public LeaveBalanceRepository(WorkKeeperDbContext context) : base(context) { }

    public async Task<IEnumerable<LeaveBalance>> GetByEmployeeAndYearAsync(Guid employeeId, int year)
    {
        return await _dbSet.Where(l => l.EmployeeId == employeeId && l.Year == year).ToListAsync();
    }

    public async Task<LeaveBalance?> GetByEmployeeTypeAndYearAsync(Guid employeeId, LeaveType type, int year)
    {
        return await _dbSet.FirstOrDefaultAsync(l => l.EmployeeId == employeeId && l.LeaveType == type && l.Year == year);
    }
}

public class LeaveConfigurationRepository : Repository<LeaveConfiguration>, ILeaveConfigurationRepository
{
    public LeaveConfigurationRepository(WorkKeeperDbContext context) : base(context) { }

    public async Task<LeaveConfiguration?> GetByTypeAsync(LeaveType type)
    {
        return await _dbSet.Include(l => l.ApplicableStatuses).FirstOrDefaultAsync(l => l.LeaveType == type);
    }

    public async Task<IEnumerable<LeaveConfiguration>> GetAllWithStatusesAsync()
    {
        return await _dbSet.Include(l => l.ApplicableStatuses).ToListAsync();
    }

    public async Task<IEnumerable<LeaveConfiguration>> GetAllWithDetailsAsync()
    {
        return await _dbSet.Include(l => l.ApplicableStatuses).ToListAsync();
    }

    public async Task<LeaveConfiguration?> GetWithDetailsAsync(Guid id)
    {
        return await _dbSet.Include(l => l.ApplicableStatuses).FirstOrDefaultAsync(l => l.Id == id);
    }
}

public class ShiftRepository : Repository<Shift>, IShiftRepository
{
    public ShiftRepository(WorkKeeperDbContext context) : base(context) { }

    public async Task<Shift?> GetByNameAsync(string name)
    {
        return await _dbSet.FirstOrDefaultAsync(s => s.Name == name);
    }

    public async Task<IEnumerable<Shift>> GetByGroupAsync(string groupName)
    {
        return await _dbSet.Include(s => s.ApplicableGroups)
            .Where(s => s.ApplicableGroups.Any(g => g.GroupName == groupName)).ToListAsync();
    }

    public async Task<Shift?> GetWithDetailsAsync(Guid id)
    {
        return await _dbSet.Include(s => s.ApplicableGroups).Include(s => s.ApplicableStatuses)
            .FirstOrDefaultAsync(s => s.Id == id);
    }

    public async Task<IEnumerable<Shift>> GetAllWithDetailsAsync()
    {
        return await _dbSet.Include(s => s.ApplicableGroups).Include(s => s.ApplicableStatuses).ToListAsync();
    }
}

public class HolidayRepository : Repository<Holiday>, IHolidayRepository
{
    public HolidayRepository(WorkKeeperDbContext context) : base(context) { }

    public async Task<Holiday?> GetByDateAsync(DateOnly date)
    {
        return await _dbSet.FirstOrDefaultAsync(h => h.Date == date);
    }

    public async Task<IEnumerable<Holiday>> GetByYearAsync(int year)
    {
        return await _dbSet.Where(h => h.Date.Year == year).Include(h => h.ApplicableGroups)
            .Include(h => h.ApplicableOffices).OrderBy(h => h.Date).ToListAsync();
    }

    public async Task<IEnumerable<Holiday>> GetByYearAndOfficeAsync(int year, string office)
    {
        return await _dbSet.Where(h => h.Date.Year == year)
            .Include(h => h.ApplicableOffices)
            .Where(h => h.ApplicableOffices.Any(o => o.Office == office)).ToListAsync();
    }

    public async Task<IEnumerable<Holiday>> GetByYearAndGroupAsync(int year, string groupName)
    {
        return await _dbSet.Where(h => h.Date.Year == year)
            .Include(h => h.ApplicableGroups)
            .Where(h => h.ApplicableGroups.Any(g => g.GroupName == groupName)).ToListAsync();
    }

    public async Task<bool> IsHolidayAsync(DateOnly date, string? office = null, string? groupName = null)
    {
        var query = _dbSet.Where(h => h.Date == date);
        if (office != null)
            query = query.Include(h => h.ApplicableOffices).Where(h => h.ApplicableOffices.Any(o => o.Office == office));
        if (groupName != null)
            query = query.Include(h => h.ApplicableGroups).Where(h => h.ApplicableGroups.Any(g => g.GroupName == groupName));
        return await query.AnyAsync();
    }

    public async Task<Holiday?> GetWithDetailsAsync(Guid id)
    {
        return await _dbSet.Include(h => h.ApplicableGroups).Include(h => h.ApplicableOffices)
            .FirstOrDefaultAsync(h => h.Id == id);
    }
}

public class NotificationRepository : Repository<Notification>, INotificationRepository
{
    public NotificationRepository(WorkKeeperDbContext context) : base(context) { }

    public async Task<IEnumerable<Notification>> GetByUserAsync(Guid userId)
    {
        return await _dbSet.Where(n => n.UserId == userId).OrderByDescending(n => n.CreatedAt).ToListAsync();
    }

    public async Task<IEnumerable<Notification>> GetUnreadByUserAsync(Guid userId)
    {
        return await _dbSet.Where(n => n.UserId == userId && !n.IsRead).OrderByDescending(n => n.CreatedAt).ToListAsync();
    }

    public async Task<int> GetUnreadCountAsync(Guid userId)
    {
        return await _dbSet.CountAsync(n => n.UserId == userId && !n.IsRead);
    }

    public async Task MarkAsReadAsync(Guid id)
    {
        var notification = await _dbSet.FindAsync(id);
        if (notification != null) notification.IsRead = true;
    }

    public async Task MarkAllAsReadAsync(Guid userId)
    {
        var notifications = await _dbSet.Where(n => n.UserId == userId && !n.IsRead).ToListAsync();
        foreach (var n in notifications) n.IsRead = true;
    }
}

public class NotificationPreferenceRepository : Repository<NotificationPreference>, INotificationPreferenceRepository
{
    public NotificationPreferenceRepository(WorkKeeperDbContext context) : base(context) { }

    public async Task<NotificationPreference?> GetByEmployeeAsync(Guid employeeId)
    {
        return await _dbSet.FirstOrDefaultAsync(n => n.EmployeeId == employeeId);
    }
}

public class AuditLogRepository : Repository<AuditLog>, IAuditLogRepository
{
    public AuditLogRepository(WorkKeeperDbContext context) : base(context) { }

    public async Task<IEnumerable<AuditLog>> GetByEntityAsync(AuditEntity entity, string entityId)
    {
        return await _dbSet.Where(a => a.Entity == entity && a.EntityId == entityId)
            .Include(a => a.ChangedBy).OrderByDescending(a => a.CreatedAt).ToListAsync();
    }

    public async Task<IEnumerable<AuditLog>> GetByUserAsync(Guid userId)
    {
        return await _dbSet.Where(a => a.ChangedById == userId)
            .OrderByDescending(a => a.CreatedAt).ToListAsync();
    }

    public async Task<IEnumerable<AuditLog>> GetByDateRangeAsync(DateTime startDate, DateTime endDate)
    {
        return await _dbSet.Where(a => a.CreatedAt >= startDate && a.CreatedAt <= endDate)
            .Include(a => a.ChangedBy).OrderByDescending(a => a.CreatedAt).ToListAsync();
    }

    public async Task<IEnumerable<AuditLog>> GetRecentAsync(int count = 100)
    {
        return await _dbSet.Include(a => a.ChangedBy).OrderByDescending(a => a.CreatedAt).Take(count).ToListAsync();
    }
}

public class RefreshTokenRepository : Repository<RefreshToken>, IRefreshTokenRepository
{
    public RefreshTokenRepository(WorkKeeperDbContext context) : base(context) { }

    public async Task<RefreshToken?> GetByTokenAsync(string token)
    {
        return await _dbSet.Include(r => r.Employee).FirstOrDefaultAsync(r => r.Token == token);
    }

    public async Task<IEnumerable<RefreshToken>> GetActiveByEmployeeAsync(Guid employeeId)
    {
        return await _dbSet.Where(r => r.EmployeeId == employeeId && r.RevokedAt == null && r.ExpiresAt > DateTime.UtcNow).ToListAsync();
    }

    public async Task RevokeAllByEmployeeAsync(Guid employeeId)
    {
        var tokens = await _dbSet.Where(r => r.EmployeeId == employeeId && r.RevokedAt == null).ToListAsync();
        foreach (var token in tokens) token.RevokedAt = DateTime.UtcNow;
    }
}

public class PasswordResetTokenRepository : Repository<PasswordResetToken>, IPasswordResetTokenRepository
{
    public PasswordResetTokenRepository(WorkKeeperDbContext context) : base(context) { }

    public async Task<PasswordResetToken?> GetActiveByHashAsync(string tokenHash)
    {
        return await _dbSet
            .Include(t => t.Employee)
            .FirstOrDefaultAsync(t => t.TokenHash == tokenHash && t.UsedAt == null && t.ExpiresAt > DateTime.UtcNow);
    }

    public async Task InvalidateAllForEmployeeAsync(Guid employeeId)
    {
        var tokens = await _dbSet
            .Where(t => t.EmployeeId == employeeId && t.UsedAt == null && t.ExpiresAt > DateTime.UtcNow)
            .ToListAsync();
        foreach (var token in tokens) token.UsedAt = DateTime.UtcNow;
    }
}
