using System.Net;
using System.Net.Mail;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using WorkKeeper.Core.Interfaces.Services;

namespace WorkKeeper.Infrastructure.Email;

/// <summary>
/// Sends mail over SMTP when an "Email:Smtp:Host" is configured. When it is not
/// configured (e.g. local development), the message is written to the log instead
/// of failing, so password-reset flows remain testable without a mail server.
/// </summary>
public class SmtpEmailSender : IEmailSender
{
    private readonly IConfiguration _configuration;
    private readonly ILogger<SmtpEmailSender> _logger;

    public SmtpEmailSender(IConfiguration configuration, ILogger<SmtpEmailSender> logger)
    {
        _configuration = configuration;
        _logger = logger;
    }

    public async Task SendAsync(string toEmail, string subject, string htmlBody, CancellationToken cancellationToken = default)
    {
        var email = _configuration.GetSection("Email");
        var host = email["Smtp:Host"];
        var fromAddress = email["FromAddress"] ?? "no-reply@workkeeper.local";
        var fromName = email["FromName"] ?? "WorkKeeper";

        if (string.IsNullOrWhiteSpace(host))
        {
            // No SMTP configured — log the email so the flow is still usable in dev/test.
            _logger.LogWarning(
                "SMTP not configured. Email NOT sent. To: {To}; Subject: {Subject}; Body: {Body}",
                toEmail, subject, htmlBody);
            return;
        }

        var port = int.TryParse(email["Smtp:Port"], out var p) ? p : 587;
        var enableSsl = !bool.TryParse(email["Smtp:EnableSsl"], out var ssl) || ssl;
        var username = email["Smtp:Username"];
        var password = email["Smtp:Password"];

        using var message = new MailMessage
        {
            From = new MailAddress(fromAddress, fromName),
            Subject = subject,
            Body = htmlBody,
            IsBodyHtml = true,
        };
        message.To.Add(toEmail);

        using var client = new SmtpClient(host, port) { EnableSsl = enableSsl };
        if (!string.IsNullOrWhiteSpace(username))
            client.Credentials = new NetworkCredential(username, password);

        await client.SendMailAsync(message, cancellationToken);
        _logger.LogInformation("Password-reset email sent to {To}", toEmail);
    }
}
