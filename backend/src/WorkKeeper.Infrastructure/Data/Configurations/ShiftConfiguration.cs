using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using WorkKeeper.Core.Entities;

namespace WorkKeeper.Infrastructure.Data.Configurations;

public class ShiftConfiguration : IEntityTypeConfiguration<Shift>
{
    public void Configure(EntityTypeBuilder<Shift> builder)
    {
        builder.ToTable("shifts");

        builder.HasKey(s => s.Id);

        builder.Property(s => s.Id)
            .HasColumnName("id")
            .HasDefaultValueSql("gen_random_uuid()");

        builder.Property(s => s.Name)
            .HasColumnName("name")
            .HasMaxLength(50)
            .IsRequired();

        builder.Property(s => s.StartTime)
            .HasColumnName("start_time")
            .IsRequired();

        builder.Property(s => s.EndTime)
            .HasColumnName("end_time")
            .IsRequired();

        builder.Property(s => s.BreakDuration)
            .HasColumnName("break_duration")
            .HasDefaultValue(60);

        builder.Property(s => s.TimeZone)
            .HasColumnName("time_zone")
            .HasMaxLength(50)
            .HasDefaultValue("IST");

        builder.Property(s => s.IsOvernight)
            .HasColumnName("is_overnight")
            .HasDefaultValue(false);

        builder.Property(s => s.CreatedAt)
            .HasColumnName("created_at")
            .HasDefaultValueSql("NOW()");

        builder.Property(s => s.UpdatedAt)
            .HasColumnName("updated_at");
    }
}

public class ShiftApplicableGroupConfiguration : IEntityTypeConfiguration<ShiftApplicableGroup>
{
    public void Configure(EntityTypeBuilder<ShiftApplicableGroup> builder)
    {
        builder.ToTable("shift_applicable_groups");

        builder.HasKey(s => s.Id);

        builder.Property(s => s.Id)
            .HasColumnName("id")
            .HasDefaultValueSql("gen_random_uuid()");

        builder.Property(s => s.ShiftId)
            .HasColumnName("shift_id")
            .IsRequired();

        builder.Property(s => s.GroupName)
            .HasColumnName("group_name")
            .HasMaxLength(50)
            .IsRequired();

        builder.HasOne(s => s.Shift)
            .WithMany(sh => sh.ApplicableGroups)
            .HasForeignKey(s => s.ShiftId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public class ShiftApplicableStatusConfiguration : IEntityTypeConfiguration<ShiftApplicableStatus>
{
    public void Configure(EntityTypeBuilder<ShiftApplicableStatus> builder)
    {
        builder.ToTable("shift_applicable_statuses");

        builder.HasKey(s => s.Id);

        builder.Property(s => s.Id)
            .HasColumnName("id")
            .HasDefaultValueSql("gen_random_uuid()");

        builder.Property(s => s.ShiftId)
            .HasColumnName("shift_id")
            .IsRequired();

        builder.Property(s => s.Status)
            .HasColumnName("status")
            .HasConversion<string>()
            .HasMaxLength(20)
            .IsRequired();

        builder.HasOne(s => s.Shift)
            .WithMany(sh => sh.ApplicableStatuses)
            .HasForeignKey(s => s.ShiftId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
