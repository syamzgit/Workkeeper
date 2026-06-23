using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using WorkKeeper.Core.Entities;

namespace WorkKeeper.Infrastructure.Data.Configurations;

public class AttendanceEntryConfiguration : IEntityTypeConfiguration<AttendanceEntry>
{
    public void Configure(EntityTypeBuilder<AttendanceEntry> builder)
    {
        builder.ToTable("attendance_entries");

        builder.HasKey(a => a.Id);

        builder.Property(a => a.Id)
            .HasColumnName("id")
            .HasDefaultValueSql("gen_random_uuid()");

        builder.Property(a => a.EmployeeId)
            .HasColumnName("employee_id")
            .IsRequired();

        builder.Property(a => a.Date)
            .HasColumnName("date")
            .IsRequired();

        builder.Property(a => a.Time)
            .HasColumnName("time")
            .IsRequired();

        builder.Property(a => a.Type)
            .HasColumnName("type")
            .HasConversion<string>()
            .HasMaxLength(10)
            .IsRequired();

        builder.Property(a => a.Source)
            .HasColumnName("source")
            .HasConversion<string>()
            .HasMaxLength(20);

        builder.Property(a => a.WorkingFromHome)
            .HasColumnName("working_from_home")
            .HasDefaultValue(false);

        builder.Property(a => a.ShiftId)
            .HasColumnName("shift_id");

        builder.Property(a => a.Location)
            .HasColumnName("location")
            .HasMaxLength(100);

        builder.Property(a => a.Gate)
            .HasColumnName("gate")
            .HasMaxLength(50);

        builder.Property(a => a.Remarks)
            .HasColumnName("remarks");

        builder.Property(a => a.CreatedAt)
            .HasColumnName("created_at")
            .HasDefaultValueSql("NOW()");

        builder.Property(a => a.CreatedById)
            .HasColumnName("created_by_id")
            .IsRequired();

        builder.HasOne(a => a.Employee)
            .WithMany(e => e.AttendanceEntries)
            .HasForeignKey(a => a.EmployeeId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(a => a.Shift)
            .WithMany()
            .HasForeignKey(a => a.ShiftId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasOne(a => a.CreatedBy)
            .WithMany()
            .HasForeignKey(a => a.CreatedById)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(a => new { a.EmployeeId, a.Date });
    }
}

public class AttendanceDailyConfiguration : IEntityTypeConfiguration<AttendanceDaily>
{
    public void Configure(EntityTypeBuilder<AttendanceDaily> builder)
    {
        builder.ToTable("attendance_daily");

        builder.HasKey(a => a.Id);

        builder.Property(a => a.Id)
            .HasColumnName("id")
            .HasDefaultValueSql("gen_random_uuid()");

        builder.Property(a => a.EmployeeId)
            .HasColumnName("employee_id")
            .IsRequired();

        builder.Property(a => a.Date)
            .HasColumnName("date")
            .IsRequired();

        builder.Property(a => a.FirstIn)
            .HasColumnName("first_in");

        builder.Property(a => a.LastOut)
            .HasColumnName("last_out");

        builder.Property(a => a.Status)
            .HasColumnName("status")
            .HasConversion<string>()
            .HasMaxLength(20);

        builder.Property(a => a.WorkingHours)
            .HasColumnName("working_hours")
            .HasPrecision(5, 2)
            .HasDefaultValue(0);

        builder.Property(a => a.WorkingFromHome)
            .HasColumnName("working_from_home")
            .HasDefaultValue(false);

        builder.Property(a => a.Source)
            .HasColumnName("source")
            .HasConversion<string>()
            .HasMaxLength(20);

        builder.Property(a => a.ShiftId)
            .HasColumnName("shift_id");

        builder.Property(a => a.Location)
            .HasColumnName("location")
            .HasMaxLength(100);

        builder.Property(a => a.Notes)
            .HasColumnName("notes");

        builder.Property(a => a.CreatedAt)
            .HasColumnName("created_at")
            .HasDefaultValueSql("NOW()");

        builder.Property(a => a.UpdatedAt)
            .HasColumnName("updated_at");

        builder.HasOne(a => a.Employee)
            .WithMany(e => e.AttendanceDailies)
            .HasForeignKey(a => a.EmployeeId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(a => a.Shift)
            .WithMany()
            .HasForeignKey(a => a.ShiftId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasIndex(a => new { a.EmployeeId, a.Date }).IsUnique();
        builder.HasIndex(a => a.Date);
    }
}
