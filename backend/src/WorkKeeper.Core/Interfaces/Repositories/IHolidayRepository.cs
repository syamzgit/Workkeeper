using WorkKeeper.Core.Entities;

namespace WorkKeeper.Core.Interfaces.Repositories;

public interface IHolidayRepository : IRepository<Holiday>
{
    Task<Holiday?> GetByDateAsync(DateOnly date);
    Task<IEnumerable<Holiday>> GetByYearAsync(int year);
    Task<IEnumerable<Holiday>> GetByYearAndOfficeAsync(int year, string office);
    Task<IEnumerable<Holiday>> GetByYearAndGroupAsync(int year, string groupName);
    Task<bool> IsHolidayAsync(DateOnly date, string? office = null, string? groupName = null);
    Task<Holiday?> GetWithDetailsAsync(Guid id);
}
