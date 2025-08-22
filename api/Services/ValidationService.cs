using ToolMatic.Api.Models;

namespace ToolMatic.Api.Services;

public interface IValidationService
{
    ValidationResult ValidatePercentageCalculation(PercentageCalculationRequest request);
    ValidationResult ValidateSalesDiscountCalculation(SalesDiscountRequest request);
}

public class ValidationService : IValidationService
{
    public ValidationResult ValidatePercentageCalculation(PercentageCalculationRequest request)
    {
        var result = new ValidationResult { IsValid = true };

        if (request == null)
        {
            result.IsValid = false;
            result.Errors.Add("Request cannot be null");
            return result;
        }

        // Validate calculation type
        var validTypes = new[] { "find_percentage", "find_value", "find_total" };
        if (string.IsNullOrWhiteSpace(request.CalculationType) || 
            !validTypes.Contains(request.CalculationType.ToLower()))
        {
            result.IsValid = false;
            result.Errors.Add("Invalid calculation type. Must be: find_percentage, find_value, or find_total");
        }

        // Validate values based on calculation type
        switch (request.CalculationType?.ToLower())
        {
            case "find_percentage":
                if (request.Value < 0)
                {
                    result.IsValid = false;
                    result.Errors.Add("Value cannot be negative");
                }
                if (request.Percentage <= 0)
                {
                    result.IsValid = false;
                    result.Errors.Add("Total value must be greater than 0");
                }
                break;

            case "find_value":
                if (request.Percentage < 0 || request.Percentage > 100)
                {
                    result.IsValid = false;
                    result.Errors.Add("Percentage must be between 0 and 100");
                }
                if (request.Value <= 0)
                {
                    result.IsValid = false;
                    result.Errors.Add("Total value must be greater than 0");
                }
                break;

            case "find_total":
                if (request.Value < 0)
                {
                    result.IsValid = false;
                    result.Errors.Add("Part value cannot be negative");
                }
                if (request.Percentage <= 0 || request.Percentage > 100)
                {
                    result.IsValid = false;
                    result.Errors.Add("Percentage must be between 0 and 100");
                }
                break;
        }

        return result;
    }

    public ValidationResult ValidateSalesDiscountCalculation(SalesDiscountRequest request)
    {
        var result = new ValidationResult { IsValid = true };

        if (request == null)
        {
            result.IsValid = false;
            result.Errors.Add("Request cannot be null");
            return result;
        }

        if (request.OriginalPrice <= 0)
        {
            result.IsValid = false;
            result.Errors.Add("Original price must be greater than 0");
        }

        if (request.DiscountPercentage < 0 || request.DiscountPercentage > 100)
        {
            result.IsValid = false;
            result.Errors.Add("Discount percentage must be between 0 and 100");
        }

        if (request.TaxPercentage.HasValue && 
            (request.TaxPercentage.Value < 0 || request.TaxPercentage.Value > 100))
        {
            result.IsValid = false;
            result.Errors.Add("Tax percentage must be between 0 and 100");
        }

        return result;
    }
}