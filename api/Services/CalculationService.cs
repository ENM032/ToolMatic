using ToolMatic.Api.Models;

namespace ToolMatic.Api.Services;

public interface ICalculationService
{
    PercentageCalculationResponse CalculatePercentage(PercentageCalculationRequest request);
    SalesDiscountResponse CalculateSalesDiscount(SalesDiscountRequest request);
}

public class CalculationService : ICalculationService
{
    private readonly IValidationService _validationService;

    public CalculationService(IValidationService validationService)
    {
        _validationService = validationService;
    }

    public PercentageCalculationResponse CalculatePercentage(PercentageCalculationRequest request)
    {
        var validation = _validationService.ValidatePercentageCalculation(request);
        
        if (!validation.IsValid)
        {
            return new PercentageCalculationResponse
            {
                Success = false,
                ErrorMessage = string.Join("; ", validation.Errors)
            };
        }

        try
        {
            return request.CalculationType.ToLower() switch
            {
                "find_percentage" => CalculateFindPercentage(request.Value, request.Percentage),
                "find_value" => CalculateFindValue(request.Percentage, request.Value),
                "find_total" => CalculateFindTotal(request.Value, request.Percentage),
                _ => new PercentageCalculationResponse
                {
                    Success = false,
                    ErrorMessage = "Invalid calculation type"
                }
            };
        }
        catch (Exception ex)
        {
            return new PercentageCalculationResponse
            {
                Success = false,
                ErrorMessage = $"Calculation error: {ex.Message}"
            };
        }
    }

    public SalesDiscountResponse CalculateSalesDiscount(SalesDiscountRequest request)
    {
        var validation = _validationService.ValidateSalesDiscountCalculation(request);
        
        if (!validation.IsValid)
        {
            return new SalesDiscountResponse
            {
                Success = false,
                ErrorMessage = string.Join("; ", validation.Errors)
            };
        }

        try
        {
            var discountAmount = Math.Round(request.OriginalPrice * (request.DiscountPercentage / 100), 2);
            var discountedPrice = Math.Round(request.OriginalPrice - discountAmount, 2);
            
            var taxAmount = request.TaxPercentage.HasValue 
                ? Math.Round(discountedPrice * (request.TaxPercentage.Value / 100), 2)
                : 0;
            
            var finalPrice = Math.Round(discountedPrice + taxAmount, 2);
            var totalSavings = Math.Round(request.OriginalPrice - finalPrice, 2);

            var formula = request.TaxPercentage.HasValue
                ? $"Original: ${request.OriginalPrice:F2} - Discount ({request.DiscountPercentage}%): ${discountAmount:F2} = ${discountedPrice:F2} + Tax ({request.TaxPercentage}%): ${taxAmount:F2} = ${finalPrice:F2}"
                : $"Original: ${request.OriginalPrice:F2} - Discount ({request.DiscountPercentage}%): ${discountAmount:F2} = ${finalPrice:F2}";

            return new SalesDiscountResponse
            {
                OriginalPrice = request.OriginalPrice,
                DiscountAmount = discountAmount,
                DiscountedPrice = discountedPrice,
                TaxAmount = request.TaxPercentage.HasValue ? taxAmount : null,
                FinalPrice = finalPrice,
                TotalSavings = totalSavings,
                Formula = formula,
                Success = true
            };
        }
        catch (Exception ex)
        {
            return new SalesDiscountResponse
            {
                Success = false,
                ErrorMessage = $"Calculation error: {ex.Message}"
            };
        }
    }

    private PercentageCalculationResponse CalculateFindPercentage(decimal partValue, decimal totalValue)
    {
        var result = Math.Round((partValue / totalValue) * 100, 2);
        return new PercentageCalculationResponse
        {
            Result = result,
            Formula = $"({partValue} ÷ {totalValue}) × 100 = {result}%",
            Explanation = $"{partValue} is {result}% of {totalValue}",
            Success = true
        };
    }

    private PercentageCalculationResponse CalculateFindValue(decimal percentage, decimal totalValue)
    {
        var result = Math.Round((percentage / 100) * totalValue, 2);
        return new PercentageCalculationResponse
        {
            Result = result,
            Formula = $"({percentage} ÷ 100) × {totalValue} = {result}",
            Explanation = $"{percentage}% of {totalValue} is {result}",
            Success = true
        };
    }

    private PercentageCalculationResponse CalculateFindTotal(decimal partValue, decimal percentage)
    {
        var result = Math.Round(partValue / (percentage / 100), 2);
        return new PercentageCalculationResponse
        {
            Result = result,
            Formula = $"{partValue} ÷ ({percentage} ÷ 100) = {result}",
            Explanation = $"If {partValue} is {percentage}% of the total, then the total is {result}",
            Success = true
        };
    }
}