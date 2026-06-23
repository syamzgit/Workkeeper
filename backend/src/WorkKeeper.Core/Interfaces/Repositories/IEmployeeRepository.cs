using WorkKeeper.Core.Entities;

namespace WorkKeeper.Core.Interfaces.Repositories;

public interface IEmployeeRepository : IRepository<Employee>
{
    Task<Employee?> GetByEmployeeIdAsync(string employeeId);
    Task<Employee?> GetByEmailAsync(string email);
    Task<IEnumerable<Employee>> GetByDepartmentAsync(string department);
    Task<IEnumerable<Employee>> GetByTeamAsync(string team);
    Task<IEnumerable<Employee>> GetDirectReportsAsync(Guid managerId);
    Task<Employee?> GetWithDetailsAsync(Guid id);
    Task<IEnumerable<Employee>> GetAllWithDetailsAsync();
    Task<string> GenerateNextEmployeeIdAsync();
}
