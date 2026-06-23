using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using WorkKeeper.Core.Entities;

namespace WorkKeeper.Infrastructure.Data.Configurations;

public class HolidayConfiguration : IEntityTypeConfiguration<Holiday>
{
    public void Configure(EntityTypeBuilder<Holiday> builder)
    {
        builder.ToTable("holidays");

        builder.HasKey(h => h.Id);

        builder.Property(h => h.Id)
            .HasColumnName("id")
            .HasDefaultValueSql("gen_random_uuid()");

        builder.Property(h => h.Name)
            .HasColumnName("name")
            .HasMaxLength(100)
            .IsRequired();

        builder.Property(h => h.Date)
            .HasColumnName("date")
            .IsRequired();

        builder.Property(h => h.Type)
            .HasColumnName("type")
            .HasConversion<string>()
            .HasMaxLength(20);

        builder.Property(h => h.CreatedAt)
            .HasColumnName("created_at")
            .HasDefaultValueSql("NOW()");

        builder.Property(h => h.UpdatedAt)
            .HasColumnName("updated_at");

        builder.HasIndex(h => h.Date);
    }
}

public class HolidayApplicableGroupConfiguration : IEntityTypeConfiguration<HolidayApplicableGroup>
{
    public void Configure(EntityTypeBuilder<HolidayApplicableGroup> builder)
    {
        builder.ToTable("holiday_applicable_groups");

        builder.HasKey(h => h.Id);

        builder.Property(h => h.Id)
            .HasColumnName("id")
            .HasDefaultValueSql("gen_random_uuid()");

        builder.Property(h => h.HolidayId)
            .HasColumnName("holiday_id")
            .IsRequired();

        builder.Property(h => h.GroupName)
            .HasColumnName("group_name")
            .HasMaxLength(50)
            .IsRequired();

        builder.HasOne(h => h.Holiday)
            .WithMany(ho => ho.ApplicableGroups)
            .HasForeignKey(h => h.HolidayId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

public class HolidayApplicableOfficeConfiguration : IEntityTypeConfiguration<HolidayApplicableOffice>
{
    public void Configure(EntityTypeBuilder<HolidayApplicableOffice> builder)
    {
        builder.ToTable("holiday_applicable_offices");

        builder.HasKey(h => h.Id);

        builder.Property(h => h.Id)
            .HasColumnName("id")
            .HasDefaultValueSql("gen_random_uuid()");

        builder.Property(h => h.HolidayId)
            .HasColumnName("holiday_id")
            .IsRequired();

        builder.Property(h => h.Office)
            .HasColumnName("office")
            .HasMaxLength(50)
            .IsRequired();

        builder.HasOne(h => h.Holiday)
            .WithMany(ho => ho.ApplicableOffices)
            .HasForeignKey(h => h.HolidayId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
