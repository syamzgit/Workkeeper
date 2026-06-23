using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WorkKeeper.Core.Interfaces.Services;

namespace WorkKeeper.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AttendanceController : ControllerBase
{
    private readonly IAttendanceService _attendanceService;

    public AttendanceController(IAttendanceService attendanceService)
    {
        _attendanceService = attendanceService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] Guid? employeeId = null,
        [FromQuery] DateTime? startDate = null,
        [FromQuery] DateTime? endDate = null,
        [FromQuery] string? status = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10)
    {
        var currentUserId = GetCurrentUserId();
        var currentUserRole = User.FindFirst(ClaimTypes.Role)?.Value;

        // Non-admins can only see their own attendance
        var targetEmployeeId = currentUserRole == "Admin" ? employeeId : currentUserId;

        var result = await _attendanceService.GetAllAsync(targetEmployeeId, startDate, endDate, status, page, pageSize);
        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return Ok(result.Value);
    }

    [HttpGet("{employeeId:guid}/date/{date:datetime}")]
    public async Task<IActionResult> GetDailyEntries(Guid employeeId, DateTime date)
    {
        var currentUserId = GetCurrentUserId();
        var currentUserRole = User.FindFirst(ClaimTypes.Role)?.Value;

        // Non-admins can only see their own attendance
        if (currentUserRole != "Admin" && currentUserId != employeeId)
            return Forbid();

        var result = await _attendanceService.GetDailyEntriesAsync(employeeId, DateOnly.FromDateTime(date));
        if (!result.IsSuccess)
            return NotFound(new { message = result.Error });

        return Ok(result.Value);
    }

    [HttpGet("entries")]
    public async Task<IActionResult> GetAllEntries(
        [FromQuery] DateTime? startDate = null,
        [FromQuery] DateTime? endDate = null,
        [FromQuery] Guid? employeeId = null)
    {
        var currentUserId = GetCurrentUserId();
        var currentUserRole = User.FindFirst(ClaimTypes.Role)?.Value;

        // Non-admins can only see their own raw entries
        var targetEmployeeId = currentUserRole == "Admin" ? employeeId : currentUserId;

        var result = await _attendanceService.GetAllEntriesAsync(startDate, endDate, targetEmployeeId);
        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return Ok(result.Value);
    }

    [HttpGet("summary")]
    public async Task<IActionResult> GetTodaySummary()
    {
        var result = await _attendanceService.GetTodaySummaryAsync();
        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return Ok(result.Value);
    }

    [HttpGet("my/today")]
    public async Task<IActionResult> GetMyTodayAttendance()
    {
        var currentUserId = GetCurrentUserId();
        var result = await _attendanceService.GetDailyEntriesAsync(currentUserId, DateOnly.FromDateTime(DateTime.UtcNow));
        if (!result.IsSuccess)
            return NotFound(new { message = result.Error });

        return Ok(result.Value);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateAttendanceRequest request)
    {
        var currentUserId = GetCurrentUserId();
        var currentUserRole = User.FindFirst(ClaimTypes.Role)?.Value;

        // Non-admins can only create their own attendance
        if (currentUserRole != "Admin" && request.EmployeeId != currentUserId)
            return Forbid();

        var result = await _attendanceService.CreateEntryAsync(request);
        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return Ok(result.Value);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateAttendanceRequest request)
    {
        var currentUserId = GetCurrentUserId();
        var currentUserRole = User.FindFirst(ClaimTypes.Role)?.Value;

        var result = await _attendanceService.UpdateEntryAsync(id, request, currentUserId, currentUserRole == "Admin");
        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return Ok(result.Value);
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var result = await _attendanceService.DeleteEntryAsync(id);
        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return NoContent();
    }

    [HttpPost("punch")]
    public async Task<IActionResult> Punch([FromBody] PunchRequest request)
    {
        var currentUserId = GetCurrentUserId();

        var createRequest = new CreateAttendanceRequest
        {
            EmployeeId = currentUserId,
            Date = DateOnly.FromDateTime(DateTime.UtcNow),
            Time = TimeOnly.FromDateTime(DateTime.UtcNow),
            Type = request.Type,
            Source = request.Source,
            WorkingFromHome = request.WorkingFromHome,
            Remarks = request.Remarks
        };

        var result = await _attendanceService.CreateEntryAsync(createRequest);
        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return Ok(result.Value);
    }

    private Guid GetCurrentUserId()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return Guid.TryParse(userIdClaim, out var id) ? id : Guid.Empty;
    }
}

public record PunchRequest(string Type, string Source, bool WorkingFromHome = false, string? Remarks = null);
