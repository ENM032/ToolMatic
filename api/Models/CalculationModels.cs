namespace ToolMatic.Api.Models;

public class PercentageCalculationRequest
{
    public decimal Value { get; set; }
    public decimal Percentage { get; set; }
    public string CalculationType { get; set; } = string.Empty; // "find_percentage", "find_value", "find_total"
}

public class PercentageCalculationResponse
{
    public decimal Result { get; set; }
    public string Formula { get; set; } = string.Empty;
    public string Explanation { get; set; } = string.Empty;
    public bool Success { get; set; }
    public string? ErrorMessage { get; set; }
}

public class SalesDiscountRequest
{
    public decimal OriginalPrice { get; set; }
    public decimal DiscountPercentage { get; set; }
    public decimal? TaxPercentage { get; set; }
}

public class SalesDiscountResponse
{
    public decimal OriginalPrice { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal DiscountedPrice { get; set; }
    public decimal? TaxAmount { get; set; }
    public decimal FinalPrice { get; set; }
    public decimal TotalSavings { get; set; }
    public string Formula { get; set; } = string.Empty;
    public bool Success { get; set; }
    public string? ErrorMessage { get; set; }
}

public class ValidationResult
{
    public bool IsValid { get; set; }
    public List<string> Errors { get; set; } = new();
}