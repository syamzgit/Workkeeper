using Microsoft.EntityFrameworkCore;
using WorkKeeper.Core.Entities;
using WorkKeeper.Core.Interfaces.Repositories;
using WorkKeeper.Infrastructure.Data;

namespace WorkKeeper.Infrastructure.Repositories;

public class EmployeeRepository : Repository<Employee>, IEmployeeRepository
{
    public EmployeeRepository(WorkKeeperDbContext context) : base(context)
    {
    }

    public async Task<Employee?> GetByEmployeeIdAsync(string employeeId)
    {
        return await _dbSet
            .Include(e => e.Shift)
            .Include(e => e.ReportingManager)
            .FirstOrDefaultAsync(e => e.EmployeeId == employeeId);
    }

    public async Task<Employee?> GetByEmailAsync(string email)
    {
        return await _dbSet
            .Include(e => e.Shift)
            .Include(e => e.ReportingManager)
            .FirstOrDefaultAsync(e => e.Email.ToLower() == email.ToLower());
    }

    public async Task<IEnumerable<Employee>> GetByDepartmentAsync(string department)
    {
        return await _dbSet
            .Where(e => e.Department == department)
            .ToListAsync();
    }

    public async Task<IEnumerable<Employee>> GetByTeamAsync(string team)
    {
        return await _dbSet
            .Where(e => e.Team == team)
            .ToListAsync();
    }

    public async Task<IEnumerable<Employee>> GetDirectReportsAsync(Guid managerId)
    {
        return await _dbSet
            .Where(e => e.ReportingManagerId == managerId)
            .ToListAsync();
    }

    public async Task<Employee?> GetWithDetailsAsync(Guid id)
    {
        return await _dbSet
            .Include(e => e.Shift)
            .Include(e => e.ReportingManager)
            .Include(e => e.LineManager)
            .FirstOrDefaultAsync(e => e.Id == id);
    }

    public async Task<IEnumerable<Employee>> GetAllWithDetailsAsync()
    {
        return await _dbSet
            .Include(e => e.Shift)
            .Include(e => e.ReportingManager)
            .ToListAsync();
    }

    public async Task<string> GenerateNextEmployeeIdAsync()
    {
        var lastEmployee = await _dbSet
            .OrderByDescending(e => e.EmployeeId)
            .FirstOrDefaultAsync();

        if (lastEmployee == null)
            return "EMP001";

        var lastIdNumber = int.Parse(lastEmployee.EmployeeId.Replace("EMP", ""));
        return $"EMP{(lastIdNumber + 1):D3}";
    }
}
