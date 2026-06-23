using WorkKeeper.Core.Entities;

namespace WorkKeeper.Core.Interfaces.Repositories;

public interface IAttendanceEntryRepository : IRepository<AttendanceEntry>
{
    Task<IEnumerable<AttendanceEntry>> GetByEmployeeAndDateAsync(Guid employeeId, DateOnly date);
    Task<IEnumerable<AttendanceEntry>> GetByEmployeeAndDateRangeAsync(Guid employeeId, DateOnly startDate, DateOnly endDate);
    Task<IEnumerable<AttendanceEntry>> GetByDateAsync(DateOnly date);
    Task<IEnumerable<AttendanceEntry>> GetAllWithEmployeeAsync(DateOnly? startDate, DateOnly? endDate, Guid? employeeId);
}

public interface IAttendanceDailyRepository : IRepository<AttendanceDaily>
{
    Task<AttendanceDaily?> GetByEmployeeAndDateAsync(Guid employeeId, DateOnly date);
    Task<IEnumerable<AttendanceDaily>> GetByEmployeeAndDateRangeAsync(Guid employeeId, DateOnly startDate, DateOnly endDate);
    Task<IEnumerable<AttendanceDaily>> GetByDateAsync(DateOnly date);
    Task<IEnumerable<AttendanceDaily>> GetByDateRangeAsync(DateOnly startDate, DateOnly endDate);
}
