using WorkKeeper.Core.Entities;

namespace WorkKeeper.Core.Interfaces.Repositories;

public interface IPasswordResetTokenRepository : IRepository<PasswordResetToken>
{
    Task<PasswordResetToken?> GetActiveByHashAsync(string tokenHash);
    Task InvalidateAllForEmployeeAsync(Guid employeeId);
}
