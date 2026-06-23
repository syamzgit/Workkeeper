using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WorkKeeper.Core.Interfaces.Services;

namespace WorkKeeper.Api.Controllers;

[ApiController]
[Route("api/audit-logs")]
[Authorize(Roles = "Admin")]
public class AuditLogsController : ControllerBase
{
    private readonly IAuditService _auditService;

    public AuditLogsController(IAuditService auditService)
    {
        _auditService = auditService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] string? entity = null,
        [FromQuery] string? action = null,
        [FromQuery] Guid? entityId = null,
        [FromQuery] Guid? changedBy = null,
        [FromQuery] DateTime? startDate = null,
        [FromQuery] DateTime? endDate = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 50)
    {
        var result = await _auditService.GetLogsAsync(
            entity, action, entityId, changedBy, startDate, endDate, page, pageSize);
        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return Ok(result.Value);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var result = await _auditService.GetByIdAsync(id);
        if (!result.IsSuccess)
            return NotFound(new { message = result.Error });

        return Ok(result.Value);
    }

    [HttpGet("entity/{entity}/{entityId:guid}")]
    public async Task<IActionResult> GetByEntity(string entity, Guid entityId)
    {
        var result = await _auditService.GetEntityHistoryAsync(entity, entityId);
        if (!result.IsSuccess)
            return BadRequest(new { message = result.Error });

        return Ok(result.Value);
    }
}
