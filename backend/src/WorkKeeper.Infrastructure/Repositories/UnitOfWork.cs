using WorkKeeper.Core.Interfaces.Repositories;
using WorkKeeper.Infrastructure.Data;

namespace WorkKeeper.Infrastructure.Repositories;

public class UnitOfWork : IUnitOfWork
{
    private readonly WorkKeeperDbContext _context;

    public UnitOfWork(WorkKeeperDbContext context)
    {
        _context = context;
        Employees = new EmployeeRepository(context);
        AttendanceEntries = new AttendanceEntryRepository(context);
        AttendanceDaily = new AttendanceDailyRepository(context);
        LeaveRequests = new LeaveRequestRepository(context);
        LeaveBalances = new LeaveBalanceRepository(context);
        LeaveConfigurations = new LeaveConfigurationRepository(context);
        Shifts = new ShiftRepository(context);
        Holidays = new HolidayRepository(context);
        Notifications = new NotificationRepository(context);
        NotificationPreferences = new NotificationPreferenceRepository(context);
        AuditLogs = new AuditLogRepository(context);
        RefreshTokens = new RefreshTokenRepository(context);
        PasswordResetTokens = new PasswordResetTokenRepository(context);
    }

    public IEmployeeRepository Employees { get; }
    public IAttendanceEntryRepository AttendanceEntries { get; }
    public IAttendanceDailyRepository AttendanceDaily { get; }
    public ILeaveRequestRepository LeaveRequests { get; }
    public ILeaveBalanceRepository LeaveBalances { get; }
    public ILeaveConfigurationRepository LeaveConfigurations { get; }
    public IShiftRepository Shifts { get; }
    public IHolidayRepository Holidays { get; }
    public INotificationRepository Notifications { get; }
    public INotificationPreferenceRepository NotificationPreferences { get; }
    public IAuditLogRepository AuditLogs { get; }
    public IRefreshTokenRepository RefreshTokens { get; }
    public IPasswordResetTokenRepository PasswordResetTokens { get; }

    public async Task<int> SaveChangesAsync()
    {
        return await _context.SaveChangesAsync();
    }

    public void Dispose()
    {
        _context.Dispose();
    }
}
