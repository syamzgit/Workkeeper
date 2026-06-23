namespace WorkKeeper.Core.Interfaces.Repositories;

public interface IUnitOfWork : IDisposable
{
    IEmployeeRepository Employees { get; }
    IAttendanceEntryRepository AttendanceEntries { get; }
    IAttendanceDailyRepository AttendanceDaily { get; }
    ILeaveRequestRepository LeaveRequests { get; }
    ILeaveBalanceRepository LeaveBalances { get; }
    ILeaveConfigurationRepository LeaveConfigurations { get; }
    IShiftRepository Shifts { get; }
    IHolidayRepository Holidays { get; }
    INotificationRepository Notifications { get; }
    INotificationPreferenceRepository NotificationPreferences { get; }
    IAuditLogRepository AuditLogs { get; }
    IRefreshTokenRepository RefreshTokens { get; }
    IPasswordResetTokenRepository PasswordResetTokens { get; }

    Task<int> SaveChangesAsync();
}
