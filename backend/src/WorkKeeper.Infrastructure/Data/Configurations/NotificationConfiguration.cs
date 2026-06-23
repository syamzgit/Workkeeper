using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using WorkKeeper.Core.Entities;

namespace WorkKeeper.Infrastructure.Data.Configurations;

public class NotificationConfiguration : IEntityTypeConfiguration<Notification>
{
    public void Configure(EntityTypeBuilder<Notification> builder)
    {
        builder.ToTable("notifications");

        builder.HasKey(n => n.Id);

        builder.Property(n => n.Id)
            .HasColumnName("id")
            .HasDefaultValueSql("gen_random_uuid()");

        builder.Property(n => n.UserId)
            .HasColumnName("user_id")
            .IsRequired();

        builder.Property(n => n.Title)
            .HasColumnName("title")
            .HasMaxLength(200)
            .IsRequired();

        builder.Property(n => n.Message)
            .HasColumnName("message")
            .IsRequired();

        builder.Property(n => n.Type)
            .HasColumnName("type")
            .HasConversion<string>()
            .HasMaxLength(20);

        builder.Property(n => n.Channel)
            .HasColumnName("channel")
            .HasConversion<string>()
            .HasMaxLength(20);

        builder.Property(n => n.Category)
            .HasColumnName("category")
            .HasConversion<string>()
            .HasMaxLength(30);

        builder.Property(n => n.IsRead)
            .HasColumnName("is_read")
            .HasDefaultValue(false);

        builder.Property(n => n.ActionLabel)
            .HasColumnName("action_label")
            .HasMaxLength(100);

        builder.Property(n => n.ActionUrl)
            .HasColumnName("action_url")
            .HasMaxLength(500);

        builder.Property(n => n.CreatedAt)
            .HasColumnName("created_at")
            .HasDefaultValueSql("NOW()");

        builder.HasOne(n => n.User)
            .WithMany(e => e.Notifications)
            .HasForeignKey(n => n.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasIndex(n => new { n.UserId, n.IsRead });
        builder.HasIndex(n => n.CreatedAt).IsDescending();
    }
}

public class NotificationPreferenceConfiguration : IEntityTypeConfiguration<NotificationPreference>
{
    public void Configure(EntityTypeBuilder<NotificationPreference> builder)
    {
        builder.ToTable("notification_preferences");

        builder.HasKey(n => n.Id);

        builder.Property(n => n.Id)
            .HasColumnName("id")
            .HasDefaultValueSql("gen_random_uuid()");

        builder.Property(n => n.EmployeeId)
            .HasColumnName("employee_id")
            .IsRequired();

        builder.HasIndex(n => n.EmployeeId).IsUnique();

        builder.Property(n => n.PreferredEmail)
            .HasColumnName("preferred_email")
            .HasMaxLength(255)
            .IsRequired();

        builder.Property(n => n.InAppNotifications)
            .HasColumnName("in_app_notifications")
            .HasDefaultValue(true);

        builder.Property(n => n.EmailNotifications)
            .HasColumnName("email_notifications")
            .HasDefaultValue(true);

        builder.Property(n => n.TeamsNotifications)
            .HasColumnName("teams_notifications")
            .HasDefaultValue(true);

        builder.Property(n => n.AlertMissingAttendance)
            .HasColumnName("alert_missing_attendance")
            .HasDefaultValue(true);

        builder.Property(n => n.AlertLeaveApprovalStatus)
            .HasColumnName("alert_leave_approval_status")
            .HasDefaultValue(true);

        builder.Property(n => n.AlertAttendanceUpdates)
            .HasColumnName("alert_attendance_updates")
            .HasDefaultValue(true);

        builder.Property(n => n.AlertAdministratorNotices)
            .HasColumnName("alert_administrator_notices")
            .HasDefaultValue(true);

        builder.Property(n => n.AlertLeaveReminders)
            .HasColumnName("alert_leave_reminders")
            .HasDefaultValue(true);

        builder.Property(n => n.CreatedAt)
            .HasColumnName("created_at")
            .HasDefaultValueSql("NOW()");

        builder.Property(n => n.UpdatedAt)
            .HasColumnName("updated_at");

        builder.HasOne(n => n.Employee)
            .WithOne(e => e.NotificationPreference)
            .HasForeignKey<NotificationPreference>(n => n.EmployeeId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
