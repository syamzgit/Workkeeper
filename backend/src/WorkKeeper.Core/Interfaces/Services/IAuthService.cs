using WorkKeeper.Core.Common;

namespace WorkKeeper.Core.Interfaces.Services;

public interface IAuthService
{
    Task<Result<LoginResponse>> LoginAsync(string email, string password);
    Task<Result> LogoutAsync(string token);
    Task<Result<TokenResponse>> RefreshTokenAsync(string refreshToken);

    /// <summary>
    /// Starts a password reset for the given organization email. Always succeeds
    /// (even for unknown emails) to avoid leaking which accounts exist.
    /// </summary>
    Task<Result> RequestPasswordResetAsync(string email);

    /// <summary>Completes a password reset using a token delivered by email.</summary>
    Task<Result> ResetPasswordAsync(string token, string newPassword);

    /// <summary>Changes the password of an already-authenticated employee.</summary>
    Task<Result> ChangePasswordAsync(Guid employeeId, string currentPassword, string newPassword);
}

public class LoginResponse
{
    public UserDto User { get; set; } = null!;
    public string AccessToken { get; set; } = string.Empty;
    public string RefreshToken { get; set; } = string.Empty;
    public int ExpiresIn { get; set; }
}

public class TokenResponse
{
    public string AccessToken { get; set; } = string.Empty;
    public string RefreshToken { get; set; } = string.Empty;
    public int ExpiresIn { get; set; }
}

// NOTE: UserDto is defined once in IEmployeeService.cs and shared across the
// WorkKeeper.Core.Interfaces.Services namespace.
