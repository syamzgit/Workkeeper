using WorkKeeper.Application.Services;
using WorkKeeper.Core.Interfaces.Repositories;
using WorkKeeper.Core.Interfaces.Services;
using WorkKeeper.Infrastructure.Repositories;

namespace WorkKeeper.Api.Extensions;

public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddApplicationServices(this IServiceCollection services)
    {
        // Application services
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<ITokenService, TokenService>();
        services.AddScoped<IEmployeeService, EmployeeService>();
        services.AddScoped<IAttendanceService, AttendanceService>();
        services.AddScoped<ILeaveService, LeaveService>();
        services.AddScoped<IShiftService, ShiftService>();
        services.AddScoped<IHolidayService, HolidayService>();
        services.AddScoped<INotificationService, NotificationService>();
        services.AddScoped<IAuditService, AuditService>();

        // AutoMapper
        services.AddAutoMapper(typeof(Application.Mappings.MappingProfile).Assembly);

        return services;
    }

    public static IServiceCollection AddInfrastructureServices(this IServiceCollection services)
    {
        // Repositories
        services.AddScoped<IEmployeeRepository, EmployeeRepository>();
        services.AddScoped<IAttendanceEntryRepository, AttendanceEntryRepository>();
        services.AddScoped<IAttendanceDailyRepository, AttendanceDailyRepository>();
        services.AddScoped<ILeaveRequestRepository, LeaveRequestRepository>();
        services.AddScoped<ILeaveBalanceRepository, LeaveBalanceRepository>();
        services.AddScoped<ILeaveConfigurationRepository, LeaveConfigurationRepository>();
        services.AddScoped<IShiftRepository, ShiftRepository>();
        services.AddScoped<IHolidayRepository, HolidayRepository>();
        services.AddScoped<INotificationRepository, NotificationRepository>();
        services.AddScoped<INotificationPreferenceRepository, NotificationPreferenceRepository>();
        services.AddScoped<IAuditLogRepository, AuditLogRepository>();
        services.AddScoped<IRefreshTokenRepository, RefreshTokenRepository>();
        services.AddScoped<IPasswordResetTokenRepository, PasswordResetTokenRepository>();
        services.AddScoped<IUnitOfWork, UnitOfWork>();

        // Email
        services.AddScoped<IEmailSender, WorkKeeper.Infrastructure.Email.SmtpEmailSender>();

        return services;
    }
}
