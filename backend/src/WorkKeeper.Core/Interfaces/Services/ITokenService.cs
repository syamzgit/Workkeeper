using WorkKeeper.Core.Entities;

namespace WorkKeeper.Core.Interfaces.Services;

public interface ITokenService
{
    Task<(string AccessToken, string RefreshToken, int ExpiresIn)> GenerateTokensAsync(Employee employee);
    Task<bool> ValidateRefreshTokenAsync(string token);
    Task RevokeRefreshTokenAsync(string token);
}
