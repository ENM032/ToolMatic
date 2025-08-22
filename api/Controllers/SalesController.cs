using Microsoft.AspNetCore.Mvc;
using ToolMatic.Api.Models;
using ToolMatic.Api.Services;

namespace ToolMatic.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SalesController : ControllerBase
{
    private readonly ICalculationService _calculationService;
    private readonly ILogger<SalesController> _logger;

    public SalesController(ICalculationService calculationService, ILogger<SalesController> logger)
    {
        _calculationService = calculationService;
        _logger = logger;
    }

    /// <summary>
    /// Calculate sales discount with optional tax calculation
    /// </summary>
    /// <param name="request">Sales discount calculation request</param>
    /// <returns>Detailed breakdown of discount, tax, and final price</returns>
    [HttpPost("discount")]
    public ActionResult<SalesDiscountResponse> CalculateDiscount([FromBody] SalesDiscountRequest request)
    {
        try
        {
            _logger.LogInformation("Processing sales discount calculation for price: {OriginalPrice}, discount: {DiscountPercentage}%", 
                request?.OriginalPrice, request?.DiscountPercentage);
            
            var result = _calculationService.CalculateSalesDiscount(request);
            
            if (!result.Success)
            {
                _logger.LogWarning("Sales discount calculation failed: {ErrorMessage}", result.ErrorMessage);
                return BadRequest(result);
            }

            _logger.LogInformation("Sales discount calculation completed successfully. Final price: {FinalPrice}", result.FinalPrice);
            return Ok(result);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unexpected error during sales discount calculation");
            return StatusCode(500, new SalesDiscountResponse
            {
                Success = false,
                ErrorMessage = "An unexpected error occurred during calculation"
            });
        }
    }

    /// <summary>
    /// Calculate multiple discount scenarios for comparison
    /// </summary>
    /// <param name="request">Base calculation request</param>
    /// <returns>Multiple discount scenarios with different percentages</returns>
    [HttpPost("compare")]
    public ActionResult<object> CompareDiscounts([FromBody] SalesDiscountRequest request)
    {
        try
        {
            if (request == null || request.OriginalPrice <= 0)
            {
                return BadRequest(new { Success = false, ErrorMessage = "Invalid original price" });
            }

            var discountPercentages = new[] { 10, 15, 20, 25, 30, 40, 50 };
            var comparisons = new List<object>();

            foreach (var discount in discountPercentages)
            {
                var comparisonRequest = new SalesDiscountRequest
                {
                    OriginalPrice = request.OriginalPrice,
                    DiscountPercentage = discount,
                    TaxPercentage = request.TaxPercentage
                };

                var result = _calculationService.CalculateSalesDiscount(comparisonRequest);
                
                if (result.Success)
                {
                    comparisons.Add(new
                    {
                        DiscountPercentage = discount,
                        DiscountAmount = result.DiscountAmount,
                        FinalPrice = result.FinalPrice,
                        TotalSavings = result.TotalSavings
                    });
                }
            }

            return Ok(new
            {
                OriginalPrice = request.OriginalPrice,
                TaxPercentage = request.TaxPercentage,
                Comparisons = comparisons,
                Success = true
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unexpected error during discount comparison");
            return StatusCode(500, new
            {
                Success = false,
                ErrorMessage = "An unexpected error occurred during comparison"
            });
        }
    }

    /// <summary>
    /// Get common discount percentages and their descriptions
    /// </summary>
    /// <returns>List of common discount scenarios</returns>
    [HttpGet("common-discounts")]
    public ActionResult<object> GetCommonDiscounts()
    {
        var discounts = new
        {
            CommonDiscounts = new[]
            {
                new { Percentage = 10, Description = "Small discount - often used for loyalty programs" },
                new { Percentage = 15, Description = "Moderate discount - common for seasonal sales" },
                new { Percentage = 20, Description = "Good discount - attractive to most customers" },
                new { Percentage = 25, Description = "Strong discount - quarter off original price" },
                new { Percentage = 30, Description = "Significant discount - often for clearance items" },
                new { Percentage = 50, Description = "Half price - major sale event" },
                new { Percentage = 75, Description = "Deep discount - end of season clearance" }
            },
            TaxRates = new[]
            {
                new { Region = "No Tax", Rate = 0.0 },
                new { Region = "Low Tax States", Rate = 4.0 },
                new { Region = "Average Tax Rate", Rate = 7.5 },
                new { Region = "High Tax States", Rate = 10.0 }
            }
        };

        return Ok(discounts);
    }

    /// <summary>
    /// Health check endpoint for the sales calculator
    /// </summary>
    /// <returns>Service status</returns>
    [HttpGet("health")]
    public ActionResult<object> HealthCheck()
    {
        return Ok(new
        {
            Service = "Sales Discount Calculator",
            Status = "Healthy",
            Timestamp = DateTime.UtcNow,
            Version = "1.0.0"
        });
    }
}