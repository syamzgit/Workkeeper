using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WorkKeeper.Core.Interfaces.Services;

namespace WorkKeeper.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ReportsController : ControllerBase
{
    private readonly IAttendanceService _attendanceService;
    private readonly ILeaveService _leaveService;

    public ReportsController(IAttendanceService attendanceService, ILeaveService leaveService)
    {
        _attendanceService = attendanceService;
        _leaveService = leaveService;
    }

    [HttpGet("attendance")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAttendanceReport(
        [FromQuery] DateTime startDate,
        [FromQuery] DateTime endDate,
        [FromQuery] string? department = null,
        [FromQuery] Guid? employeeId = null)
    {
        var result = await _attendanceService.GetReportAsync(
            DateOnly.FromDateTime(startDate),
            DateOnly.FromDateTime(endDate),
            department,
            employeeId);
        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return Ok(result.Value);
    }

    [HttpGet("leave")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetLeaveReport(
        [FromQuery] DateTime startDate,
        [FromQuery] DateTime endDate,
        [FromQuery] string? department = null,
        [FromQuery] string? leaveType = null,
        [FromQuery] Guid? employeeId = null)
    {
        var result = await _leaveService.GetReportAsync(
            DateOnly.FromDateTime(startDate),
            DateOnly.FromDateTime(endDate),
            department,
            leaveType,
            employeeId);
        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return Ok(result.Value);
    }

    [HttpGet("work-hours")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetWorkHoursReport(
        [FromQuery] DateTime startDate,
        [FromQuery] DateTime endDate,
        [FromQuery] string? department = null,
        [FromQuery] Guid? employeeId = null)
    {
        var result = await _attendanceService.GetWorkHoursReportAsync(
            DateOnly.FromDateTime(startDate),
            DateOnly.FromDateTime(endDate),
            department,
            employeeId);
        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return Ok(result.Value);
    }

    [HttpGet("my/attendance")]
    public async Task<IActionResult> GetMyAttendanceReport(
        [FromQuery] DateTime startDate,
        [FromQuery] DateTime endDate)
    {
        var currentUserId = GetCurrentUserId();
        var result = await _attendanceService.GetReportAsync(
            DateOnly.FromDateTime(startDate),
            DateOnly.FromDateTime(endDate),
            null,
            currentUserId);
        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return Ok(result.Value);
    }

    [HttpGet("my/leave")]
    public async Task<IActionResult> GetMyLeaveReport(
        [FromQuery] DateTime startDate,
        [FromQuery] DateTime endDate,
        [FromQuery] string? leaveType = null)
    {
        var currentUserId = GetCurrentUserId();
        var result = await _leaveService.GetReportAsync(
            DateOnly.FromDateTime(startDate),
            DateOnly.FromDateTime(endDate),
            null,
            leaveType,
            currentUserId);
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
