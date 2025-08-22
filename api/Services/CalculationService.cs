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
        try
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

            return request.CalculationType.ToLower() switch
            {
                "find_percentage" => CalculateFindPercentage(request.Value, request.Percentage),
                "find_value" => CalculateFindValue(request.Percentage, request.Value),
                "find_total" => CalculateFindTotal(request.Value, request.Percentage),
                _ => throw new InvalidOperationException($"Unsupported calculation type: {request.CalculationType}")
            };
        }
        catch (InvalidOperationException ex)
        {
            return new PercentageCalculationResponse
            {
                Success = false,
                ErrorMessage = ex.Message
            };
        }
        catch (Exception ex)
        {
            return new PercentageCalculationResponse
            {
                Success = false,
                ErrorMessage = $"An error occurred during calculation: {ex.Message}"
            };
        }
    }

    public SalesDiscountResponse CalculateSalesDiscount(SalesDiscountRequest request)
    {
        try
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

            var discountAmount = Math.Round(request.OriginalPrice * (request.DiscountPercentage / 100), 2);
            var discountedPrice = request.OriginalPrice - discountAmount;
            
            decimal taxAmount = 0;
            decimal finalPrice = discountedPrice;
            
            if (request.TaxPercentage.HasValue)
            {
                taxAmount = Math.Round(discountedPrice * (request.TaxPercentage.Value / 100), 2);
                finalPrice = discountedPrice + taxAmount;
            }
            
            var totalSavings = request.OriginalPrice - finalPrice;
            
            // Generate formula string
            var formula = GenerateSalesDiscountFormula(request, discountAmount, taxAmount, finalPrice);
            
            return new SalesDiscountResponse
            {
                Success = true,
                OriginalPrice = request.OriginalPrice,
                DiscountAmount = Math.Round(discountAmount, 2),
                DiscountedPrice = Math.Round(discountedPrice, 2),
                TaxAmount = request.TaxPercentage.HasValue ? Math.Round(taxAmount, 2) : null,
                FinalPrice = Math.Round(finalPrice, 2),
                TotalSavings = Math.Round(totalSavings, 2),
                Formula = formula
            };
        }
        catch (Exception ex)
        {
            return new SalesDiscountResponse
            {
                Success = false,
                ErrorMessage = $"An error occurred during calculation: {ex.Message}"
            };
        }
    }

    private PercentageCalculationResponse CalculateFindPercentage(decimal partValue, decimal totalValue)
    {
        var result = Math.Round((partValue / totalValue) * 100, 2);
        var resultFormatted = result % 1 == 0 ? result.ToString("F0") : result.ToString("F2");
        var partFormatted = partValue % 1 == 0 ? partValue.ToString("F0") : partValue.ToString("F2");
        var totalFormatted = totalValue % 1 == 0 ? totalValue.ToString("F0") : totalValue.ToString("F2");
        
        return new PercentageCalculationResponse
        {
            Result = result,
            Formula = $"({partFormatted} ÷ {totalFormatted}) × 100 = {resultFormatted}%",
            Explanation = $"{partFormatted} is {resultFormatted}% of {totalFormatted}",
            Success = true
        };
    }

    private PercentageCalculationResponse CalculateFindValue(decimal percentage, decimal totalValue)
    {
        var result = Math.Round((percentage / 100) * totalValue, 2);
        var resultFormatted = result % 1 == 0 ? result.ToString("F0") : result.ToString("F2");
        var percentageFormatted = percentage % 1 == 0 ? percentage.ToString("F0") : percentage.ToString("F2");
        var totalFormatted = totalValue % 1 == 0 ? totalValue.ToString("F0") : totalValue.ToString("F2");
        
        return new PercentageCalculationResponse
        {
            Result = result,
            Formula = $"({percentageFormatted} ÷ 100) × {totalFormatted} = {resultFormatted}",
            Explanation = $"{percentageFormatted}% of {totalFormatted} is {resultFormatted}",
            Success = true
        };
    }

    private PercentageCalculationResponse CalculateFindTotal(decimal partValue, decimal percentage)
    {
        var result = Math.Round(partValue / (percentage / 100), 2);
        var resultFormatted = result % 1 == 0 ? result.ToString("F0") : result.ToString("F2");
        var partFormatted = partValue % 1 == 0 ? partValue.ToString("F0") : partValue.ToString("F2");
        var percentageFormatted = percentage % 1 == 0 ? percentage.ToString("F0") : percentage.ToString("F2");
        
        return new PercentageCalculationResponse
        {
            Result = result,
            Formula = $"{partFormatted} ÷ ({percentageFormatted} ÷ 100) = {resultFormatted}",
            Explanation = $"If {partFormatted} is {percentageFormatted}% of the total, then the total is {resultFormatted}",
            Success = true
        };
    }

    private string GenerateSalesDiscountFormula(SalesDiscountRequest request, decimal discountAmount, decimal taxAmount, decimal finalPrice)
    {
        var discountPercentageFormatted = request.DiscountPercentage % 1 == 0 ? request.DiscountPercentage.ToString("F0") : request.DiscountPercentage.ToString("F2");
        var taxPercentageFormatted = request.TaxPercentage.HasValue && request.TaxPercentage.Value % 1 == 0 ? request.TaxPercentage.Value.ToString("F0") : request.TaxPercentage?.ToString("F2");
        
        var discountedPrice = request.OriginalPrice - discountAmount;
        
        return request.TaxPercentage.HasValue
            ? $"Original: ${request.OriginalPrice:F2} - Discount: ${discountAmount:F2} ({discountPercentageFormatted}%) = ${discountedPrice:F2} + Tax: ${taxAmount:F2} ({taxPercentageFormatted}%) = ${finalPrice:F2}"
            : $"Original: ${request.OriginalPrice:F2} - Discount: ${discountAmount:F2} ({discountPercentageFormatted}%) = ${finalPrice:F2}";
    }
}