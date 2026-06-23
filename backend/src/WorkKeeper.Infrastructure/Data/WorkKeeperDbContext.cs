using Microsoft.EntityFrameworkCore;
using WorkKeeper.Core.Entities;

namespace WorkKeeper.Infrastructure.Data;

public class WorkKeeperDbContext : DbContext
{
    public WorkKeeperDbContext(DbContextOptions<WorkKeeperDbContext> options) : base(options)
    {
    }

    public DbSet<Employee> Employees => Set<Employee>();
    public DbSet<Shift> Shifts => Set<Shift>();
    public DbSet<ShiftApplicableGroup> ShiftApplicableGroups => Set<ShiftApplicableGroup>();
    public DbSet<ShiftApplicableStatus> ShiftApplicableStatuses => Set<ShiftApplicableStatus>();
    public DbSet<AttendanceEntry> AttendanceEntries => Set<AttendanceEntry>();
    public DbSet<AttendanceDaily> AttendanceDailies => Set<AttendanceDaily>();
    public DbSet<LeaveRequest> LeaveRequests => Set<LeaveRequest>();
    public DbSet<LeaveRequestCopiedTo> LeaveRequestCopiedTos => Set<LeaveRequestCopiedTo>();
    public DbSet<LeaveBalance> LeaveBalances => Set<LeaveBalance>();
    public DbSet<LeaveConfiguration> LeaveConfigurations => Set<LeaveConfiguration>();
    public DbSet<LeaveConfigApplicableStatus> LeaveConfigApplicableStatuses => Set<LeaveConfigApplicableStatus>();
    public DbSet<Holiday> Holidays => Set<Holiday>();
    public DbSet<HolidayApplicableGroup> HolidayApplicableGroups => Set<HolidayApplicableGroup>();
    public DbSet<HolidayApplicableOffice> HolidayApplicableOffices => Set<HolidayApplicableOffice>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<NotificationPreference> NotificationPreferences => Set<NotificationPreference>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    public DbSet<PasswordResetToken> PasswordResetTokens => Set<PasswordResetToken>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Apply all configurations from this assembly
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(WorkKeeperDbContext).Assembly);
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        // Auto-update UpdatedAt for auditable entities
        foreach (var entry in ChangeTracker.Entries<Core.Common.AuditableEntity>())
        {
            if (entry.State == EntityState.Modified)
            {
                entry.Entity.UpdatedAt = DateTime.UtcNow;
            }
        }

        return base.SaveChangesAsync(cancellationToken);
    }
}
