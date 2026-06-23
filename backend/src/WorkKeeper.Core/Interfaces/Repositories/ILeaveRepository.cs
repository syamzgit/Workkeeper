using WorkKeeper.Core.Entities;
using WorkKeeper.Core.Enums;

namespace WorkKeeper.Core.Interfaces.Repositories;

public interface ILeaveRequestRepository : IRepository<LeaveRequest>
{
    Task<IEnumerable<LeaveRequest>> GetByEmployeeAsync(Guid employeeId);
    Task<IEnumerable<LeaveRequest>> GetByStatusAsync(LeaveStatus status);
    Task<IEnumerable<LeaveRequest>> GetPendingForManagerAsync(string managerName);
    Task<IEnumerable<LeaveRequest>> GetVisibleToUserAsync(Guid userId);
    Task<IEnumerable<LeaveRequest>> GetPendingForManagerByIdAsync(Guid managerId);
    Task<IEnumerable<LeaveRequest>> GetApprovedByEmployeeAndYearAsync(Guid employeeId, int year);
    Task<IEnumerable<LeaveRequest>> GetByDateRangeAsync(DateOnly startDate, DateOnly endDate);
    Task<LeaveRequest?> GetWithDetailsAsync(Guid id);
    Task<IEnumerable<LeaveRequest>> GetAllWithDetailsAsync();
}

public interface ILeaveBalanceRepository : IRepository<LeaveBalance>
{
    Task<IEnumerable<LeaveBalance>> GetByEmployeeAndYearAsync(Guid employeeId, int year);
    Task<LeaveBalance?> GetByEmployeeTypeAndYearAsync(Guid employeeId, LeaveType type, int year);
}

public interface ILeaveConfigurationRepository : IRepository<LeaveConfiguration>
{
    Task<LeaveConfiguration?> GetByTypeAsync(LeaveType type);
    Task<IEnumerable<LeaveConfiguration>> GetAllWithStatusesAsync();
    Task<IEnumerable<LeaveConfiguration>> GetAllWithDetailsAsync();
    Task<LeaveConfiguration?> GetWithDetailsAsync(Guid id);
}
