using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using WorkKeeper.Core.Common;
using WorkKeeper.Core.Entities;
using WorkKeeper.Core.Interfaces.Repositories;
using WorkKeeper.Core.Interfaces.Services;

namespace WorkKeeper.Application.Services;

public class AuthService : IAuthService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly ITokenService _tokenService;
    private readonly IEmailSender _emailSender;
    private readonly IConfiguration _configuration;
    private readonly ILogger<AuthService> _logger;

    public AuthService(
        IUnitOfWork unitOfWork,
        ITokenService tokenService,
        IEmailSender emailSender,
        IConfiguration configuration,
        ILogger<AuthService> logger)
    {
        _unitOfWork = unitOfWork;
        _tokenService = tokenService;
        _emailSender = emailSender;
        _configuration = configuration;
        _logger = logger;
    }

    public async Task<Result<LoginResponse>> LoginAsync(string email, string password)
    {
        var employee = await _unitOfWork.Employees.GetByEmailAsync(email);
        if (employee == null)
            return Result<LoginResponse>.Failure("Invalid email or password");

        if (!BCrypt.Net.BCrypt.Verify(password, employee.PasswordHash))
            return Result<LoginResponse>.Failure("Invalid email or password");

        var (accessToken, refreshToken, expiresIn) = await _tokenService.GenerateTokensAsync(employee);

        var userDto = new UserDto
        {
            Id = employee.Id,
            EmployeeId = employee.EmployeeId,
            Name = employee.Name,
            Email = employee.Email,
            Avatar = employee.AvatarUrl,
            Department = employee.Department,
            Designation = employee.Designation,
            ReportingManager = employee.ReportingManager?.Name ?? "",
            Group = employee.GroupName,
            Office = employee.Office,
            Team = employee.Team,
            Status = employee.Status.ToString().ToLower(),
            Role = employee.Role.ToString().ToLower(),
            JoinDate = employee.JoinDate.ToString("yyyy-MM-dd"),
            Phone = employee.Phone,
            YearsOfExperience = employee.YearsOfExperience,
            ShiftId = employee.ShiftId?.ToString(),
            CreatedDate = employee.CreatedAt.ToString("yyyy-MM-dd")
        };

        return Result<LoginResponse>.Success(new LoginResponse
        {
            User = userDto,
            AccessToken = accessToken,
            RefreshToken = refreshToken,
            ExpiresIn = expiresIn
        });
    }

    public async Task<Result> LogoutAsync(string token)
    {
        await _tokenService.RevokeRefreshTokenAsync(token);
        return Result.Success();
    }

    public async Task<Result<TokenResponse>> RefreshTokenAsync(string refreshToken)
    {
        var storedToken = await _unitOfWork.RefreshTokens.GetByTokenAsync(refreshToken);
        if (storedToken == null || !storedToken.IsActive)
            return Result<TokenResponse>.Failure("Invalid or expired refresh token");

        var employee = storedToken.Employee;

        // Revoke old token
        storedToken.RevokedAt = DateTime.UtcNow;

        // Generate new tokens
        var (newAccessToken, newRefreshToken, expiresIn) = await _tokenService.GenerateTokensAsync(employee);

        // Link old token to new
        storedToken.ReplacedById = (await _unitOfWork.RefreshTokens.GetByTokenAsync(newRefreshToken))?.Id;

        await _unitOfWork.SaveChangesAsync();

        return Result<TokenResponse>.Success(new TokenResponse
        {
            AccessToken = newAccessToken,
            RefreshToken = newRefreshToken,
            ExpiresIn = expiresIn
        });
    }

    public async Task<Result> RequestPasswordResetAsync(string email)
    {
        if (string.IsNullOrWhiteSpace(email))
            return Result.Success(); // never reveal validity

        var employee = await _unitOfWork.Employees.GetByEmailAsync(email.Trim());

        // Always behave the same whether or not the email exists (no account enumeration).
        if (employee == null)
        {
            _logger.LogInformation("Password reset requested for unknown email {Email}", email);
            return Result.Success();
        }

        // Invalidate any outstanding tokens for this employee, then issue a new one.
        await _unitOfWork.PasswordResetTokens.InvalidateAllForEmployeeAsync(employee.Id);

        var rawToken = GenerateUrlSafeToken();
        var ttlMinutes = int.TryParse(_configuration["PasswordReset:TokenExpirationMinutes"], out var m) ? m : 60;

        await _unitOfWork.PasswordResetTokens.AddAsync(new PasswordResetToken
        {
            EmployeeId = employee.Id,
            TokenHash = HashToken(rawToken),
            ExpiresAt = DateTime.UtcNow.AddMinutes(ttlMinutes)
        });
        await _unitOfWork.SaveChangesAsync();

        var baseUrl = (_configuration["PasswordReset:FrontendBaseUrl"] ?? "http://localhost:5173").TrimEnd('/');
        var resetLink = $"{baseUrl}/reset-password?token={Uri.EscapeDataString(rawToken)}";

        var body =
            $"<p>Hello {System.Net.WebUtility.HtmlEncode(employee.Name)},</p>" +
            $"<p>We received a request to reset the password for your WorkKeeper account ({System.Net.WebUtility.HtmlEncode(employee.Email)}).</p>" +
            $"<p><a href=\"{resetLink}\">Click here to reset your password</a>. This link expires in {ttlMinutes} minutes and can be used once.</p>" +
            "<p>If you did not request this, you can safely ignore this email.</p>";

        try
        {
            await _emailSender.SendAsync(employee.Email, "Reset your WorkKeeper password", body);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send password reset email to {Email}", employee.Email);
            // Still return success to the caller — do not leak send failures to the client.
        }

        return Result.Success();
    }

    public async Task<Result> ResetPasswordAsync(string token, string newPassword)
    {
        if (string.IsNullOrWhiteSpace(token))
            return Result.Failure("Invalid or expired reset token");

        var passwordError = ValidatePassword(newPassword);
        if (passwordError != null)
            return Result.Failure(passwordError);

        var stored = await _unitOfWork.PasswordResetTokens.GetActiveByHashAsync(HashToken(token));
        if (stored == null)
            return Result.Failure("Invalid or expired reset token");

        var employee = stored.Employee;
        employee.PasswordHash = BCrypt.Net.BCrypt.HashPassword(newPassword);
        stored.UsedAt = DateTime.UtcNow;

        // Revoke all refresh tokens so existing sessions cannot continue with the old password.
        await _unitOfWork.RefreshTokens.RevokeAllByEmployeeAsync(employee.Id);
        await _unitOfWork.SaveChangesAsync();

        _logger.LogInformation("Password reset completed for {Email}", employee.Email);
        return Result.Success();
    }

    public async Task<Result> ChangePasswordAsync(Guid employeeId, string currentPassword, string newPassword)
    {
        var employee = await _unitOfWork.Employees.GetByIdAsync(employeeId);
        if (employee == null)
            return Result.Failure("Employee not found");

        if (!BCrypt.Net.BCrypt.Verify(currentPassword, employee.PasswordHash))
            return Result.Failure("Current password is incorrect");

        var passwordError = ValidatePassword(newPassword);
        if (passwordError != null)
            return Result.Failure(passwordError);

        employee.PasswordHash = BCrypt.Net.BCrypt.HashPassword(newPassword);
        await _unitOfWork.RefreshTokens.RevokeAllByEmployeeAsync(employee.Id);
        await _unitOfWork.SaveChangesAsync();

        return Result.Success();
    }

    private static string GenerateUrlSafeToken()
    {
        // 32 random bytes -> URL-safe base64 (no padding).
        var bytes = RandomNumberGenerator.GetBytes(32);
        return Convert.ToBase64String(bytes)
            .Replace('+', '-').Replace('/', '_').TrimEnd('=');
    }

    private static string HashToken(string token)
    {
        var hash = SHA256.HashData(Encoding.UTF8.GetBytes(token));
        return Convert.ToHexString(hash);
    }

    private static string? ValidatePassword(string? password)
    {
        if (string.IsNullOrWhiteSpace(password) || password.Length < 8)
            return "Password must be at least 8 characters long";
        if (!password.Any(char.IsLetter) || !password.Any(char.IsDigit))
            return "Password must contain at least one letter and one number";
        return null;
    }
}
