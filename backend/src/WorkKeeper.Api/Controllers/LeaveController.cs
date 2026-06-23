using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WorkKeeper.Core.Interfaces.Services;

namespace WorkKeeper.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class LeaveController : ControllerBase
{
    private readonly ILeaveService _leaveService;

    public LeaveController(ILeaveService leaveService)
    {
        _leaveService = leaveService;
    }

    [HttpGet("requests")]
    public async Task<IActionResult> GetRequests(
        [FromQuery] Guid? employeeId = null,
        [FromQuery] string? status = null,
        [FromQuery] string? type = null,
        [FromQuery] DateTime? startDate = null,
        [FromQuery] DateTime? endDate = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10)
    {
        var currentUserId = GetCurrentUserId();

        // The service scopes results: admins see everything; everyone else sees their
        // own requests plus those of their direct reports (reporting manager view).
        var result = await _leaveService.GetRequestsAsync(
            currentUserId, IsAdmin(), employeeId, status, type, startDate, endDate, page, pageSize);
        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return Ok(result.Value);
    }

    [HttpGet("requests/{id:guid}")]
    public async Task<IActionResult> GetRequest(Guid id)
    {
        var result = await _leaveService.GetRequestByIdAsync(id);
        if (!result.IsSuccess)
            return NotFound(new { message = result.Error });

        return Ok(result.Value);
    }

    [HttpPost("requests")]
    public async Task<IActionResult> CreateRequest([FromBody] CreateLeaveRequest request)
    {
        var currentUserId = GetCurrentUserId();
        request.EmployeeId = currentUserId;

        var result = await _leaveService.CreateRequestAsync(request);
        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return CreatedAtAction(nameof(GetRequest), new { id = result.Value!.Id }, result.Value);
    }

    [HttpPut("requests/{id:guid}")]
    public async Task<IActionResult> UpdateRequest(Guid id, [FromBody] UpdateLeaveRequest request)
    {
        var currentUserId = GetCurrentUserId();
        var result = await _leaveService.UpdateRequestAsync(id, request, currentUserId);
        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return Ok(result.Value);
    }

    [HttpPost("requests/{id:guid}/approve")]
    public async Task<IActionResult> ApproveRequest(Guid id, [FromBody] ApproveLeaveRequest? request = null)
    {
        var currentUserId = GetCurrentUserId();
        var result = await _leaveService.ApproveRequestAsync(id, currentUserId, IsAdmin(), request?.Comments);
        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return Ok(result.Value);
    }

    [HttpPost("requests/{id:guid}/reject")]
    public async Task<IActionResult> RejectRequest(Guid id, [FromBody] RejectLeaveRequest request)
    {
        var currentUserId = GetCurrentUserId();
        var result = await _leaveService.RejectRequestAsync(id, currentUserId, IsAdmin(), request.Reason);
        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return Ok(result.Value);
    }

    [HttpPost("requests/{id:guid}/withdraw")]
    public async Task<IActionResult> WithdrawRequest(Guid id)
    {
        var currentUserId = GetCurrentUserId();
        var result = await _leaveService.WithdrawRequestAsync(id, currentUserId);
        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return Ok(result.Value);
    }

    [HttpPost("requests/{id:guid}/cancel")]
    public async Task<IActionResult> CancelRequest(Guid id)
    {
        var currentUserId = GetCurrentUserId();
        var result = await _leaveService.CancelRequestAsync(id, currentUserId);
        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return Ok(result.Value);
    }

    [HttpGet("balance")]
    public async Task<IActionResult> GetMyBalance([FromQuery] int? year = null)
    {
        var currentUserId = GetCurrentUserId();
        var result = await _leaveService.GetBalanceAsync(currentUserId, year ?? DateTime.UtcNow.Year);
        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return Ok(result.Value);
    }

    [HttpGet("balance/{employeeId:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetEmployeeBalance(Guid employeeId, [FromQuery] int? year = null)
    {
        var result = await _leaveService.GetBalanceAsync(employeeId, year ?? DateTime.UtcNow.Year);
        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return Ok(result.Value);
    }

    [HttpGet("configurations")]
    public async Task<IActionResult> GetConfigurations()
    {
        var result = await _leaveService.GetConfigurationsAsync();
        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return Ok(result.Value);
    }

    [HttpPut("configurations/{id:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateConfiguration(Guid id, [FromBody] UpdateLeaveConfigurationRequest request)
    {
        var result = await _leaveService.UpdateConfigurationAsync(id, request);
        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return Ok(result.Value);
    }

    [HttpGet("pending-approvals")]
    public async Task<IActionResult> GetPendingApprovals([FromQuery] int page = 1, [FromQuery] int pageSize = 10)
    {
        var result = await _leaveService.GetPendingApprovalsAsync(GetCurrentUserId(), IsAdmin(), page, pageSize);
        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return Ok(result.Value);
    }

    private Guid GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return Guid.TryParse(userIdClaim, out var id) ? id : Guid.Empty;
    }

    private bool IsAdmin() => User.IsInRole("Admin");
}

public record ApproveLeaveRequest(string? Comments = null);
public record RejectLeaveRequest(string Reason);
