using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using System.Security.Cryptography;
using WorkKeeper.Core.Entities;
using WorkKeeper.Core.Enums;

namespace WorkKeeper.Infrastructure.Data;

/// <summary>
/// Bootstraps the database with the minimum reference data required for the
/// application to function (shifts, leave configurations, holidays) and a single
/// administrator account sourced from configuration. It seeds NO sample employees,
/// attendance, or leave records — all business data is created at runtime through
/// the application. Seeding is idempotent: nothing is created if data already exists.
/// </summary>
public class DataSeeder
{
    private readonly WorkKeeperDbContext _context;
    private readonly IConfiguration _configuration;
    private readonly ILogger<DataSeeder> _logger;

    public DataSeeder(WorkKeeperDbContext context, IConfiguration configuration, ILogger<DataSeeder> logger)
    {
        _context = context;
        _configuration = configuration;
        _logger = logger;
    }

    public async Task SeedAsync()
    {
        await _context.Database.MigrateAsync();

        // Reference data (safe to seed once; skipped if already present).
        var shifts = await _context.Shifts.AnyAsync()
            ? await _context.Shifts.ToDictionaryAsync(s => s.Name.ToLower(), s => s)
            : await SeedShiftsAsync();

        if (!await _context.LeaveConfigurations.AnyAsync())
            await SeedLeaveConfigurationsAsync();

        if (!await _context.Holidays.AnyAsync())
            await SeedHolidaysAsync();

        // Bootstrap a single administrator account if there are no users yet.
        if (!await _context.Employees.AnyAsync())
        {
            var admin = await SeedAdminAsync(shifts);
            await SeedLeaveBalancesAsync(new List<Employee> { admin });
            await _context.SaveChangesAsync();
        }
    }

    private async Task<Dictionary<string, Shift>> SeedShiftsAsync()
    {
        var shifts = new List<Shift>
        {
            new()
            {
                Name = "General",
                StartTime = new TimeOnly(9, 0),
                EndTime = new TimeOnly(18, 0),
                BreakDuration = 60,
                IsOvernight = false,
                ApplicableGroups = new List<ShiftApplicableGroup>
                {
                    new() { GroupName = "Tech" },
                    new() { GroupName = "Quality" },
                    new() { GroupName = "Operations" },
                    new() { GroupName = "Finance" }
                },
                ApplicableStatuses = new List<ShiftApplicableStatus>
                {
                    new() { Status = EmployeeStatus.Active },
                    new() { Status = EmployeeStatus.Probation },
                    new() { Status = EmployeeStatus.Permanent }
                }
            },
            new()
            {
                Name = "Evening",
                StartTime = new TimeOnly(14, 0),
                EndTime = new TimeOnly(23, 0),
                BreakDuration = 60,
                IsOvernight = false,
                ApplicableGroups = new List<ShiftApplicableGroup>
                {
                    new() { GroupName = "Tech" },
                    new() { GroupName = "Quality" }
                },
                ApplicableStatuses = new List<ShiftApplicableStatus>
                {
                    new() { Status = EmployeeStatus.Active },
                    new() { Status = EmployeeStatus.Permanent }
                }
            },
            new()
            {
                Name = "Night",
                StartTime = new TimeOnly(22, 0),
                EndTime = new TimeOnly(7, 0),
                BreakDuration = 60,
                IsOvernight = true,
                ApplicableGroups = new List<ShiftApplicableGroup>
                {
                    new() { GroupName = "Tech" }
                },
                ApplicableStatuses = new List<ShiftApplicableStatus>
                {
                    new() { Status = EmployeeStatus.Active },
                    new() { Status = EmployeeStatus.Permanent }
                }
            }
        };

        await _context.Shifts.AddRangeAsync(shifts);
        await _context.SaveChangesAsync();

        return shifts.ToDictionary(s => s.Name.ToLower(), s => s);
    }

    private async Task SeedLeaveConfigurationsAsync()
    {
        var configs = new List<LeaveConfiguration>
        {
            new()
            {
                LeaveType = LeaveType.Privilege,
                MaxDaysPerYear = 24,
                CarryForwardDays = 5,
                MinServiceDaysRequired = 0,
                RequiresApproval = true,
                ApplicableStatuses = new List<LeaveConfigApplicableStatus>
                {
                    new() { Status = EmployeeStatus.Active },
                    new() { Status = EmployeeStatus.Permanent },
                    new() { Status = EmployeeStatus.Probation }
                }
            },
            new()
            {
                LeaveType = LeaveType.Optional,
                MaxDaysPerYear = 3,
                CarryForwardDays = 0,
                MinServiceDaysRequired = 0,
                RequiresApproval = true,
                ApplicableStatuses = new List<LeaveConfigApplicableStatus>
                {
                    new() { Status = EmployeeStatus.Active },
                    new() { Status = EmployeeStatus.Permanent },
                    new() { Status = EmployeeStatus.Probation }
                }
            },
            new()
            {
                LeaveType = LeaveType.Paternity,
                MaxDaysPerYear = 5,
                CarryForwardDays = 0,
                MinServiceDaysRequired = 180,
                RequiresApproval = true,
                ApplicableStatuses = new List<LeaveConfigApplicableStatus>
                {
                    new() { Status = EmployeeStatus.Active },
                    new() { Status = EmployeeStatus.Permanent }
                }
            },
            new()
            {
                LeaveType = LeaveType.Maternity,
                MaxDaysPerYear = 180,
                CarryForwardDays = 0,
                MinServiceDaysRequired = 80,
                RequiresApproval = true,
                ApplicableStatuses = new List<LeaveConfigApplicableStatus>
                {
                    new() { Status = EmployeeStatus.Active },
                    new() { Status = EmployeeStatus.Permanent }
                }
            },
            new()
            {
                LeaveType = LeaveType.Bereavement,
                MaxDaysPerYear = 5,
                CarryForwardDays = 0,
                MinServiceDaysRequired = 0,
                RequiresApproval = true,
                ApplicableStatuses = new List<LeaveConfigApplicableStatus>
                {
                    new() { Status = EmployeeStatus.Active },
                    new() { Status = EmployeeStatus.Permanent },
                    new() { Status = EmployeeStatus.Probation }
                }
            },
            new()
            {
                LeaveType = LeaveType.Compensation,
                MaxDaysPerYear = 12,
                CarryForwardDays = 0,
                MinServiceDaysRequired = 0,
                RequiresApproval = true,
                ApplicableStatuses = new List<LeaveConfigApplicableStatus>
                {
                    new() { Status = EmployeeStatus.Active },
                    new() { Status = EmployeeStatus.Permanent }
                }
            },
            new()
            {
                LeaveType = LeaveType.LossOfPay,
                MaxDaysPerYear = 365,
                CarryForwardDays = 0,
                MinServiceDaysRequired = 0,
                RequiresApproval = true,
                ApplicableStatuses = new List<LeaveConfigApplicableStatus>
                {
                    new() { Status = EmployeeStatus.Active },
                    new() { Status = EmployeeStatus.Permanent },
                    new() { Status = EmployeeStatus.Probation }
                }
            }
        };

        await _context.LeaveConfigurations.AddRangeAsync(configs);
        await _context.SaveChangesAsync();
    }

    private async Task SeedHolidaysAsync()
    {
        var holidays = new List<Holiday>
        {
            new()
            {
                Name = "New Year's Day",
                Date = new DateOnly(2026, 1, 1),
                Type = HolidayType.Public,
                ApplicableGroups = new List<HolidayApplicableGroup>(),
                ApplicableOffices = new List<HolidayApplicableOffice>()
            },
            new()
            {
                Name = "Republic Day",
                Date = new DateOnly(2026, 1, 26),
                Type = HolidayType.Public,
                ApplicableGroups = new List<HolidayApplicableGroup>(),
                ApplicableOffices = new List<HolidayApplicableOffice>()
            },
            new()
            {
                Name = "Holi",
                Date = new DateOnly(2026, 3, 10),
                Type = HolidayType.Public,
                ApplicableGroups = new List<HolidayApplicableGroup>(),
                ApplicableOffices = new List<HolidayApplicableOffice>()
            },
            new()
            {
                Name = "Good Friday",
                Date = new DateOnly(2026, 4, 3),
                Type = HolidayType.Optional,
                ApplicableGroups = new List<HolidayApplicableGroup>(),
                ApplicableOffices = new List<HolidayApplicableOffice>()
            },
            new()
            {
                Name = "May Day",
                Date = new DateOnly(2026, 5, 1),
                Type = HolidayType.Public,
                ApplicableGroups = new List<HolidayApplicableGroup>(),
                ApplicableOffices = new List<HolidayApplicableOffice>()
            },
            new()
            {
                Name = "Independence Day",
                Date = new DateOnly(2026, 8, 15),
                Type = HolidayType.Public,
                ApplicableGroups = new List<HolidayApplicableGroup>(),
                ApplicableOffices = new List<HolidayApplicableOffice>()
            },
            new()
            {
                Name = "Janmashtami",
                Date = new DateOnly(2026, 8, 25),
                Type = HolidayType.Optional,
                ApplicableGroups = new List<HolidayApplicableGroup>(),
                ApplicableOffices = new List<HolidayApplicableOffice>()
            },
            new()
            {
                Name = "Gandhi Jayanti",
                Date = new DateOnly(2026, 10, 2),
                Type = HolidayType.Public,
                ApplicableGroups = new List<HolidayApplicableGroup>(),
                ApplicableOffices = new List<HolidayApplicableOffice>()
            },
            new()
            {
                Name = "Dussehra",
                Date = new DateOnly(2026, 10, 20),
                Type = HolidayType.Public,
                ApplicableGroups = new List<HolidayApplicableGroup>(),
                ApplicableOffices = new List<HolidayApplicableOffice>()
            },
            new()
            {
                Name = "Diwali",
                Date = new DateOnly(2026, 11, 8),
                Type = HolidayType.Public,
                ApplicableGroups = new List<HolidayApplicableGroup>(),
                ApplicableOffices = new List<HolidayApplicableOffice>()
            },
            new()
            {
                Name = "Diwali (Day 2)",
                Date = new DateOnly(2026, 11, 9),
                Type = HolidayType.Public,
                ApplicableGroups = new List<HolidayApplicableGroup>(),
                ApplicableOffices = new List<HolidayApplicableOffice>()
            },
            new()
            {
                Name = "Bhai Dooj",
                Date = new DateOnly(2026, 11, 10),
                Type = HolidayType.Optional,
                ApplicableGroups = new List<HolidayApplicableGroup>(),
                ApplicableOffices = new List<HolidayApplicableOffice>()
            },
            new()
            {
                Name = "Christmas",
                Date = new DateOnly(2026, 12, 25),
                Type = HolidayType.Public,
                ApplicableGroups = new List<HolidayApplicableGroup>(),
                ApplicableOffices = new List<HolidayApplicableOffice>()
            }
        };

        await _context.Holidays.AddRangeAsync(holidays);
        await _context.SaveChangesAsync();
    }

    private async Task<Employee> SeedAdminAsync(Dictionary<string, Shift> shifts)
    {
        var generalShift = shifts.TryGetValue("general", out var s) ? s : shifts.Values.First();

        // Admin credentials come from configuration / environment — never hardcoded.
        var adminEmail =
            _configuration["Seed:AdminEmail"]
            ?? Environment.GetEnvironmentVariable("SEED_ADMIN_EMAIL")
            ?? "admin@workkeeper.local";

        var adminPassword =
            _configuration["Seed:AdminPassword"]
            ?? Environment.GetEnvironmentVariable("SEED_ADMIN_PASSWORD");

        if (string.IsNullOrWhiteSpace(adminPassword))
        {
            // Generate a strong random password and surface it once in the logs so the
            // operator can sign in and rotate it. Avoids shipping a known default.
            adminPassword = GenerateRandomPassword();
            _logger.LogWarning(
                "No Seed:AdminPassword configured. A random administrator password was generated for {Email}: {Password} — sign in and change it immediately.",
                adminEmail, adminPassword);
        }

        var admin = new Employee
        {
            EmployeeId = "ADMIN001",
            Name = "System Administrator",
            Email = adminEmail,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(adminPassword),
            Department = "Administration",
            Designation = "System Administrator",
            GroupName = "Admin",
            Office = "Head Office",
            Team = "IT",
            Phone = "",
            Status = EmployeeStatus.Active,
            Role = UserRole.Admin,
            ShiftId = generalShift.Id,
            JoinDate = DateOnly.FromDateTime(DateTime.UtcNow),
            YearsOfExperience = 0,
            ContractType = ContractType.FullTime,
            TimeZone = "IST"
        };

        await _context.Employees.AddAsync(admin);
        await _context.SaveChangesAsync();

        _logger.LogInformation("Seeded administrator account {Email}", adminEmail);
        return admin;
    }

    private static string GenerateRandomPassword()
    {
        // 18 random bytes -> URL-safe string, guaranteed to satisfy the app password policy.
        var bytes = RandomNumberGenerator.GetBytes(18);
        var raw = Convert.ToBase64String(bytes).Replace('+', 'A').Replace('/', 'B').TrimEnd('=');
        return raw + "9a"; // ensure at least one digit + letter
    }

    private async Task SeedLeaveBalancesAsync(List<Employee> employees)
    {
        var year = DateTime.UtcNow.Year;
        var balances = new List<LeaveBalance>();

        foreach (var employee in employees)
        {
            // Privilege leave
            balances.Add(new LeaveBalance
            {
                EmployeeId = employee.Id,
                LeaveType = LeaveType.Privilege,
                Year = year,
                TotalDays = employee.Status == EmployeeStatus.Probation ? 12 : 24,
                UsedDays = 0,
                CarryForward = 0
            });

            // Optional leave
            balances.Add(new LeaveBalance
            {
                EmployeeId = employee.Id,
                LeaveType = LeaveType.Optional,
                Year = year,
                TotalDays = 3,
                UsedDays = 0,
                CarryForward = 0
            });

            // Compensation leave
            balances.Add(new LeaveBalance
            {
                EmployeeId = employee.Id,
                LeaveType = LeaveType.Compensation,
                Year = year,
                TotalDays = 0,
                UsedDays = 0,
                CarryForward = 0
            });
        }

        await _context.LeaveBalances.AddRangeAsync(balances);
    }
}
