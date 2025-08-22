using Microsoft.AspNetCore.Mvc;
using ToolMatic.Api.Models;
using ToolMatic.Api.Services;

namespace ToolMatic.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PercentageController : ControllerBase
{
    private readonly ICalculationService _calculationService;
    private readonly ILogger<PercentageController> _logger;

    public PercentageController(ICalculationService calculationService, ILogger<PercentageController> logger)
    {
        _calculationService = calculationService;
        _logger = logger;
    }

    /// <summary>
    /// Calculate percentage based on the specified calculation type
    /// </summary>
    /// <param name="request">Percentage calculation request</param>
    /// <returns>Calculation result with formula and explanation</returns>
    [HttpPost("calculate")]
    public ActionResult<PercentageCalculationResponse> Calculate([FromBody] PercentageCalculationRequest request)
    {
        try
        {
            _logger.LogInformation("Processing percentage calculation: {CalculationType}", request?.CalculationType);
            
            var result = _calculationService.CalculatePercentage(request);
            
            if (!result.Success)
            {
                _logger.LogWarning("Percentage calculation failed: {ErrorMessage}", result.ErrorMessage);
                return BadRequest(result);
            }

            _logger.LogInformation("Percentage calculation completed successfully");
            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unexpected error during percentage calculation");
            return StatusCode(500, new PercentageCalculationResponse
            {
                Success = false,
                ErrorMessage = "An unexpected error occurred during calculation"
            });
        }
    }

    /// <summary>
    /// Get information about available calculation types
    /// </summary>
    /// <returns>List of supported calculation types with descriptions</returns>
    [HttpGet("types")]
    public ActionResult<object> GetCalculationTypes()
    {
        var types = new
        {
            CalculationTypes = new[]
            {
                new
                {
                    Type = "find_percentage",
                    Description = "Find what percentage one number is of another",
                    Example = "What percentage is 25 of 100? (Answer: 25%)",
                    RequiredFields = new[] { "value (part)", "percentage (total)" }
                },
                new
                {
                    Type = "find_value",
                    Description = "Find the value that represents a percentage of a total",
                    Example = "What is 25% of 100? (Answer: 25)",
                    RequiredFields = new[] { "percentage", "value (total)" }
                },
                new
                {
                    Type = "find_total",
                    Description = "Find the total when you know a part and its percentage",
                    Example = "If 25 is 25% of the total, what is the total? (Answer: 100)",
                    RequiredFields = new[] { "value (part)", "percentage" }
                }
            }
        };

        return Ok(types);
    }

    /// <summary>
    /// Health check endpoint for the percentage calculator
    /// </summary>
    /// <returns>Service status</returns>
    [HttpGet("health")]
    public ActionResult<object> HealthCheck()
    {
        return Ok(new
        {
            Service = "Percentage Calculator",
            Status = "Healthy",
            Timestamp = DateTime.UtcNow,
            Version = "1.0.0"
        });
    }
}