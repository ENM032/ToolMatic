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
        if (string.IsNullOrWhiteSpace(request.CalculationType))
        {
            result.IsValid = false;
            result.Errors.Add("Calculation type is required");
        }
        else if (!validTypes.Contains(request.CalculationType))
        {
            result.IsValid = false;
            result.Errors.Add($"Unsupported calculation type: {request.CalculationType}. Supported types: find_percentage, find_value, find_total");
        }

        // Check for extremely large values
        const decimal maxValue = 1000000; // Set reasonable upper bound
        if (request.Value >= maxValue || request.Percentage >= maxValue)
        {
            result.IsValid = false;
            result.Errors.Add("Values are too large for calculation");
            return result;
        }

        // Check for negative values (general validation)
        if (request.Value < 0 || request.Percentage < 0)
        {
            result.IsValid = false;
            result.Errors.Add("Value must be non-negative");
        }

        // Validate values based on calculation type
        switch (request.CalculationType)
        {
            case "find_percentage":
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
                if (request.Percentage <= 0 || request.Percentage > 100)
                {
                    result.IsValid = false;
                    result.Errors.Add("Percentage must be between 0 and 100");
                }
                break;
        }

        // Check for zero percentage in division operations
        if ((request.CalculationType == "find_total" || request.CalculationType == "find_percentage") && request.Percentage == 0)
        {
            result.IsValid = false;
            result.Errors.Add("Percentage cannot be zero for this calculation type");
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
            result.Errors.Add("Original price must be greater than zero");
        }

        // Check for extremely large values
        const decimal maxValue = 1000000; // Set reasonable upper bound
        if (request.OriginalPrice >= maxValue)
        {
            result.IsValid = false;
            result.Errors.Add("Original price is too large for calculation");
        }

        if (request.DiscountPercentage < 0 || request.DiscountPercentage > 100)
        {
            result.IsValid = false;
            result.Errors.Add("Discount percentage must be between 0 and 100");
        }

        if (request.TaxPercentage.HasValue)
        {
            if (request.TaxPercentage.Value < 0)
            {
                result.IsValid = false;
                result.Errors.Add("Tax percentage cannot be negative");
            }
            else if (request.TaxPercentage.Value > 50)
            {
                result.IsValid = false;
                result.Errors.Add("Tax percentage cannot exceed 50%");
            }
        }

        return result;
    }
}