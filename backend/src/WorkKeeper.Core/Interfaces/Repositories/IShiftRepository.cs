using WorkKeeper.Core.Entities;

namespace WorkKeeper.Core.Interfaces.Repositories;

public interface IShiftRepository : IRepository<Shift>
{
    Task<Shift?> GetByNameAsync(string name);
    Task<IEnumerable<Shift>> GetByGroupAsync(string groupName);
    Task<Shift?> GetWithDetailsAsync(Guid id);
    Task<IEnumerable<Shift>> GetAllWithDetailsAsync();
}
