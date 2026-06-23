using WorkKeeper.Core.Entities;

namespace WorkKeeper.Core.Interfaces.Repositories;

public interface IRefreshTokenRepository : IRepository<RefreshToken>
{
    Task<RefreshToken?> GetByTokenAsync(string token);
    Task<IEnumerable<RefreshToken>> GetActiveByEmployeeAsync(Guid employeeId);
    Task RevokeAllByEmployeeAsync(Guid employeeId);
}
