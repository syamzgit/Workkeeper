using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using WorkKeeper.Core.Entities;

namespace WorkKeeper.Infrastructure.Data.Configurations;

public class LeaveRequestConfiguration : IEntityTypeConfiguration<LeaveRequest>
{
    public void Configure(EntityTypeBuilder<LeaveRequest> builder)
    {
        builder.ToTable("leave_requests");

        builder.HasKey(l => l.Id);

        builder.Property(l => l.Id)
            .HasColumnName("id")
            .HasDefaultValueSql("gen_random_uuid()");

        builder.Property(l => l.EmployeeId)
            .HasColumnName("employee_id")
            .IsRequired();

        builder.Property(l => l.Type)
            .HasColumnName("type")
            .HasConversion<string>()
            .HasMaxLength(20)
            .IsRequired();

        builder.Property(l => l.StartDate)
            .HasColumnName("start_date")
            .IsRequired();

        builder.Property(l => l.EndDate)
            .HasColumnName("end_date")
            .IsRequired();

        builder.Property(l => l.Days)
            .HasColumnName("days")
            .HasPrecision(4, 1)
            .IsRequired();

        builder.Property(l => l.Reason)
            .HasColumnName("reason")
            .IsRequired();

        builder.Property(l => l.Status)
            .HasColumnName("status")
            .HasConversion<string>()
            .HasMaxLength(20);

        builder.Property(l => l.ApprovedById)
            .HasColumnName("approved_by_id");

        builder.Property(l => l.ApprovedAt)
            .HasColumnName("approved_at");

        builder.Property(l => l.Comments)
            .HasColumnName("comments");

        builder.Property(l => l.RejectionReason)
            .HasColumnName("rejection_reason");

        builder.Property(l => l.WithdrawalReason)
            .HasColumnName("withdrawal_reason");

        builder.Property(l => l.CreatedAt)
            .HasColumnName("created_at")
            .HasDefaultValueSql("NOW()");

        builder.Property(l => l.UpdatedAt)
            .HasColumnName("updated_at");

        builder.HasOne(l => l.Employee)
            .WithMany(e => e.LeaveRequests)
            .HasForeignKey(l => l.EmployeeId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(l => l.ApprovedBy)
            .WithMany()
            .HasForeignKey(l => l.ApprovedById)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasIndex(l => l.EmployeeId);
        builder.HasIndex(l => l.Status);
        builder.HasIndex(l => new { l.StartDate, l.EndDate });
    }
}

public class LeaveRequestCopiedToConfiguration : IEntityTypeConfiguration<LeaveRequestCopiedTo>
{
    public void Configure(EntityTypeBuilder<LeaveRequestCopiedTo> builder)
    {
        builder.ToTable("leave_request_copied_to");

        builder.HasKey(l => l.Id);

        builder.Property(l => l.Id)
            .HasColumnName("id")
            .HasDefaultValueSql("gen_random_uuid()");

        builder.Property(l => l.LeaveRequestId)
            .HasColumnName("leave_request_id")
            .IsRequired();

        builder.Property(l => l.CopiedToName)
            .HasColumnName("copied_to_name")
            .HasMaxLength(100)
            .IsRequired();

        builder.HasOne(l => l.LeaveRequest)
            .WithMany(lr => lr.CopiedTo)
            .HasForeignKey(l => l.LeaveRequestId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public class LeaveBalanceConfiguration : IEntityTypeConfiguration<LeaveBalance>
{
    public void Configure(EntityTypeBuilder<LeaveBalance> builder)
    {
        builder.ToTable("leave_balances");

        builder.HasKey(l => l.Id);

        builder.Property(l => l.Id)
            .HasColumnName("id")
            .HasDefaultValueSql("gen_random_uuid()");

        builder.Property(l => l.EmployeeId)
            .HasColumnName("employee_id")
            .IsRequired();

        builder.Property(l => l.LeaveType)
            .HasColumnName("leave_type")
            .HasConversion<string>()
            .HasMaxLength(20)
            .IsRequired();

        builder.Property(l => l.Year)
            .HasColumnName("year")
            .IsRequired();

        builder.Property(l => l.TotalDays)
            .HasColumnName("total_days")
            .HasPrecision(5, 1);

        builder.Property(l => l.UsedDays)
            .HasColumnName("used_days")
            .HasPrecision(5, 1)
            .HasDefaultValue(0);

        builder.Property(l => l.CarryForward)
            .HasColumnName("carry_forward")
            .HasPrecision(5, 1)
            .HasDefaultValue(0);

        builder.Property(l => l.CreatedAt)
            .HasColumnName("created_at")
            .HasDefaultValueSql("NOW()");

        builder.Property(l => l.UpdatedAt)
            .HasColumnName("updated_at");

        builder.Ignore(l => l.RemainingDays); // Computed property

        builder.HasOne(l => l.Employee)
            .WithMany(e => e.LeaveBalances)
            .HasForeignKey(l => l.EmployeeId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasIndex(l => new { l.EmployeeId, l.LeaveType, l.Year }).IsUnique();
    }
}

public class LeaveConfigurationEntityConfiguration : IEntityTypeConfiguration<Core.Entities.LeaveConfiguration>
{
    public void Configure(EntityTypeBuilder<Core.Entities.LeaveConfiguration> builder)
    {
        builder.ToTable("leave_configurations");

        builder.HasKey(l => l.Id);

        builder.Property(l => l.Id)
            .HasColumnName("id")
            .HasDefaultValueSql("gen_random_uuid()");

        builder.Property(l => l.LeaveType)
            .HasColumnName("leave_type")
            .HasConversion<string>()
            .HasMaxLength(20)
            .IsRequired();

        builder.HasIndex(l => l.LeaveType).IsUnique();

        builder.Property(l => l.MinServiceDaysRequired)
            .HasColumnName("min_service_days_required")
            .HasDefaultValue(0);

        builder.Property(l => l.MaxDaysPerYear)
            .HasColumnName("max_days_per_year")
            .IsRequired();

        builder.Property(l => l.CarryForwardDays)
            .HasColumnName("carry_forward_days")
            .HasDefaultValue(0);

        builder.Property(l => l.RequiresApproval)
            .HasColumnName("requires_approval")
            .HasDefaultValue(true);

        builder.Property(l => l.Description)
            .HasColumnName("description");

        builder.Property(l => l.CreatedAt)
            .HasColumnName("created_at")
            .HasDefaultValueSql("NOW()");

        builder.Property(l => l.UpdatedAt)
            .HasColumnName("updated_at");
    }
}

public class LeaveConfigApplicableStatusConfiguration : IEntityTypeConfiguration<LeaveConfigApplicableStatus>
{
    public void Configure(EntityTypeBuilder<LeaveConfigApplicableStatus> builder)
    {
        builder.ToTable("leave_config_applicable_statuses");

        builder.HasKey(l => l.Id);

        builder.Property(l => l.Id)
            .HasColumnName("id")
            .HasDefaultValueSql("gen_random_uuid()");

        builder.Property(l => l.LeaveConfigurationId)
            .HasColumnName("leave_configuration_id")
            .IsRequired();

        builder.Property(l => l.Status)
            .HasColumnName("status")
            .HasConversion<string>()
            .HasMaxLength(20)
            .IsRequired();

        builder.HasOne(l => l.LeaveConfiguration)
            .WithMany(lc => lc.ApplicableStatuses)
            .HasForeignKey(l => l.LeaveConfigurationId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
