using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using WorkKeeper.Core.Entities;

namespace WorkKeeper.Infrastructure.Data.Configurations;

public class EmployeeConfiguration : IEntityTypeConfiguration<Employee>
{
    public void Configure(EntityTypeBuilder<Employee> builder)
    {
        builder.ToTable("employees");

        builder.HasKey(e => e.Id);

        builder.Property(e => e.Id)
            .HasColumnName("id")
            .HasDefaultValueSql("gen_random_uuid()");

        builder.Property(e => e.EmployeeId)
            .HasColumnName("employee_id")
            .HasMaxLength(20)
            .IsRequired();

        builder.HasIndex(e => e.EmployeeId).IsUnique();

        builder.Property(e => e.Name)
            .HasColumnName("name")
            .HasMaxLength(100)
            .IsRequired();

        builder.Property(e => e.Email)
            .HasColumnName("email")
            .HasMaxLength(255)
            .IsRequired();

        builder.HasIndex(e => e.Email).IsUnique();

        builder.Property(e => e.PersonalEmail)
            .HasColumnName("personal_email")
            .HasMaxLength(255);

        builder.Property(e => e.PasswordHash)
            .HasColumnName("password_hash")
            .HasMaxLength(255)
            .IsRequired();

        builder.Property(e => e.AvatarUrl)
            .HasColumnName("avatar_url")
            .HasMaxLength(500);

        builder.Property(e => e.Phone)
            .HasColumnName("phone")
            .HasMaxLength(20)
            .IsRequired();

        builder.Property(e => e.AlternatePhone)
            .HasColumnName("alternate_phone")
            .HasMaxLength(20);

        builder.Property(e => e.DateOfBirth)
            .HasColumnName("date_of_birth");

        builder.Property(e => e.Address)
            .HasColumnName("address");

        builder.Property(e => e.Department)
            .HasColumnName("department")
            .HasMaxLength(100)
            .IsRequired();

        builder.Property(e => e.Designation)
            .HasColumnName("designation")
            .HasMaxLength(100)
            .IsRequired();

        builder.Property(e => e.ReportingManagerId)
            .HasColumnName("reporting_manager_id");

        builder.Property(e => e.LineManagerId)
            .HasColumnName("line_manager_id");

        builder.Property(e => e.GroupName)
            .HasColumnName("group_name")
            .HasMaxLength(50)
            .IsRequired();

        builder.Property(e => e.Office)
            .HasColumnName("office")
            .HasMaxLength(50)
            .IsRequired();

        builder.Property(e => e.Team)
            .HasColumnName("team")
            .HasMaxLength(50)
            .IsRequired();

        builder.Property(e => e.TimeZone)
            .HasColumnName("time_zone")
            .HasMaxLength(50)
            .HasDefaultValue("IST");

        builder.Property(e => e.YearsOfExperience)
            .HasColumnName("years_of_experience")
            .HasDefaultValue(0);

        builder.Property(e => e.TotalExperience)
            .HasColumnName("total_experience");

        builder.Property(e => e.OrganizationExperience)
            .HasColumnName("organization_experience");

        builder.Property(e => e.JoinDate)
            .HasColumnName("join_date")
            .IsRequired();

        builder.Property(e => e.Status)
            .HasColumnName("status")
            .HasConversion<string>()
            .HasMaxLength(20);

        builder.Property(e => e.Role)
            .HasColumnName("role")
            .HasConversion<string>()
            .HasMaxLength(20);

        builder.Property(e => e.ShiftId)
            .HasColumnName("shift_id");

        builder.Property(e => e.ProbationEndDate)
            .HasColumnName("probation_end_date");

        builder.Property(e => e.IsTrainee)
            .HasColumnName("is_trainee")
            .HasDefaultValue(false);

        builder.Property(e => e.ContractType)
            .HasColumnName("contract_type")
            .HasConversion<string>()
            .HasMaxLength(20);

        builder.Property(e => e.ProfileCompletionStatus)
            .HasColumnName("profile_completion_status")
            .HasConversion<string>()
            .HasMaxLength(30);

        builder.Property(e => e.ProfileCompletedAt)
            .HasColumnName("profile_completed_at");

        builder.Property(e => e.CreatedAt)
            .HasColumnName("created_at")
            .HasDefaultValueSql("NOW()");

        builder.Property(e => e.UpdatedAt)
            .HasColumnName("updated_at");

        // Self-referencing relationships
        builder.HasOne(e => e.ReportingManager)
            .WithMany(e => e.DirectReports)
            .HasForeignKey(e => e.ReportingManagerId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(e => e.LineManager)
            .WithMany()
            .HasForeignKey(e => e.LineManagerId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(e => e.Shift)
            .WithMany(s => s.Employees)
            .HasForeignKey(e => e.ShiftId)
            .OnDelete(DeleteBehavior.SetNull);

        // Indexes
        builder.HasIndex(e => e.Department);
        builder.HasIndex(e => e.Team);
        builder.HasIndex(e => e.Status);
        builder.HasIndex(e => e.ReportingManagerId);
    }
}
