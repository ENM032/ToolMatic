using FluentAssertions;
using ToolMatic.Api.Models;
using ToolMatic.Api.Services;
using Xunit;

namespace ToolMatic.Api.Tests.Services;

public class ValidationServiceTests
{
    private readonly ValidationService _validationService;

    public ValidationServiceTests()
    {
        _validationService = new ValidationService();
    }

    #region ValidatePercentageCalculation Tests

    [Fact]
    public void ValidatePercentageCalculation_WithValidFindPercentageRequest_ReturnsValid()
    {
        // Arrange
        var request = new PercentageCalculationRequest
        {
            Value = 25,
            Percentage = 100,
            CalculationType = "find_percentage"
        };

        // Act
        var result = _validationService.ValidatePercentageCalculation(request);

        // Assert
        result.Should().NotBeNull();
        result.IsValid.Should().BeTrue();
        result.Errors.Should().BeEmpty();
    }

    [Fact]
    public void ValidatePercentageCalculation_WithValidFindValueRequest_ReturnsValid()
    {
        // Arrange
        var request = new PercentageCalculationRequest
        {
            Value = 100,
            Percentage = 25,
            CalculationType = "find_value"
        };

        // Act
        var result = _validationService.ValidatePercentageCalculation(request);

        // Assert
        result.Should().NotBeNull();
        result.IsValid.Should().BeTrue();
        result.Errors.Should().BeEmpty();
    }

    [Fact]
    public void ValidatePercentageCalculation_WithValidFindTotalRequest_ReturnsValid()
    {
        // Arrange
        var request = new PercentageCalculationRequest
        {
            Value = 25,
            Percentage = 25,
            CalculationType = "find_total"
        };

        // Act
        var result = _validationService.ValidatePercentageCalculation(request);

        // Assert
        result.Should().NotBeNull();
        result.IsValid.Should().BeTrue();
        result.Errors.Should().BeEmpty();
    }

    [Fact]
    public void ValidatePercentageCalculation_WithNullRequest_ReturnsInvalid()
    {
        // Act
        var result = _validationService.ValidatePercentageCalculation(null);

        // Assert
        result.Should().NotBeNull();
        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain("Request cannot be null");
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData(" ")]
    public void ValidatePercentageCalculation_WithInvalidCalculationType_ReturnsInvalid(string calculationType)
    {
        // Arrange
        var request = new PercentageCalculationRequest
        {
            Value = 25,
            Percentage = 100,
            CalculationType = calculationType
        };

        // Act
        var result = _validationService.ValidatePercentageCalculation(request);

        // Assert
        result.Should().NotBeNull();
        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain("Calculation type is required");
    }

    [Theory]
    [InlineData("invalid_type")]
    [InlineData("FIND_PERCENTAGE")]
    [InlineData("find-percentage")]
    [InlineData("percentage")]
    public void ValidatePercentageCalculation_WithUnsupportedCalculationType_ReturnsInvalid(string calculationType)
    {
        // Arrange
        var request = new PercentageCalculationRequest
        {
            Value = 25,
            Percentage = 100,
            CalculationType = calculationType
        };

        // Act
        var result = _validationService.ValidatePercentageCalculation(request);

        // Assert
        result.Should().NotBeNull();
        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain($"Unsupported calculation type: {calculationType}. Supported types: find_percentage, find_value, find_total");
    }

    [Theory]
    [InlineData(-1, 100)]
    [InlineData(25, -1)]
    [InlineData(-10, -5)]
    public void ValidatePercentageCalculation_WithNegativeValues_ReturnsInvalid(decimal value, decimal percentage)
    {
        // Arrange
        var request = new PercentageCalculationRequest
        {
            Value = value,
            Percentage = percentage,
            CalculationType = "find_percentage"
        };

        // Act
        var result = _validationService.ValidatePercentageCalculation(request);

        // Assert
        result.Should().NotBeNull();
        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain("Value must be non-negative");
    }

    [Theory]
    [InlineData("find_total", 25, 0)]
    [InlineData("find_percentage", 25, 0)]
    public void ValidatePercentageCalculation_WithZeroPercentageForDivision_ReturnsInvalid(string calculationType, decimal value, decimal percentage)
    {
        // Arrange
        var request = new PercentageCalculationRequest
        {
            Value = value,
            Percentage = percentage,
            CalculationType = calculationType
        };

        // Act
        var result = _validationService.ValidatePercentageCalculation(request);

        // Assert
        result.Should().NotBeNull();
        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain("Percentage cannot be zero for this calculation type");
    }

    [Theory]
    [InlineData(999999999, 100)]
    [InlineData(100, 999999999)]
    public void ValidatePercentageCalculation_WithExtremelyLargeValues_ReturnsInvalid(decimal value, decimal percentage)
    {
        // Arrange
        var request = new PercentageCalculationRequest
        {
            Value = value,
            Percentage = percentage,
            CalculationType = "find_percentage"
        };

        // Act
        var result = _validationService.ValidatePercentageCalculation(request);

        // Assert
        result.Should().NotBeNull();
        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain("Values are too large for calculation");
    }

    [Theory]
    [InlineData(0, 100, "find_percentage")]
    [InlineData(100, 0, "find_value")]
    [InlineData(0, 25, "find_total")]
    public void ValidatePercentageCalculation_WithZeroValues_ReturnsValid(decimal value, decimal percentage, string calculationType)
    {
        // Arrange
        var request = new PercentageCalculationRequest
        {
            Value = value,
            Percentage = percentage,
            CalculationType = calculationType
        };

        // Act
        var result = _validationService.ValidatePercentageCalculation(request);

        // Assert
        result.Should().NotBeNull();
        result.IsValid.Should().BeTrue();
        result.Errors.Should().BeEmpty();
    }

    #endregion

    #region ValidateSalesDiscountCalculation Tests

    [Fact]
    public void ValidateSalesDiscountCalculation_WithValidRequestWithoutTax_ReturnsValid()
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = 100.00m,
            DiscountPercentage = 20.00m,
            TaxPercentage = null
        };

        // Act
        var result = _validationService.ValidateSalesDiscountCalculation(request);

        // Assert
        result.Should().NotBeNull();
        result.IsValid.Should().BeTrue();
        result.Errors.Should().BeEmpty();
    }

    [Fact]
    public void ValidateSalesDiscountCalculation_WithValidRequestWithTax_ReturnsValid()
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = 100.00m,
            DiscountPercentage = 20.00m,
            TaxPercentage = 8.25m
        };

        // Act
        var result = _validationService.ValidateSalesDiscountCalculation(request);

        // Assert
        result.Should().NotBeNull();
        result.IsValid.Should().BeTrue();
        result.Errors.Should().BeEmpty();
    }

    [Fact]
    public void ValidateSalesDiscountCalculation_WithNullRequest_ReturnsInvalid()
    {
        // Act
        var result = _validationService.ValidateSalesDiscountCalculation(null);

        // Assert
        result.Should().NotBeNull();
        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain("Request cannot be null");
    }

    [Theory]
    [InlineData(-1.00)]
    [InlineData(-100.00)]
    [InlineData(0.00)]
    public void ValidateSalesDiscountCalculation_WithInvalidOriginalPrice_ReturnsInvalid(decimal originalPrice)
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = originalPrice,
            DiscountPercentage = 20.00m,
            TaxPercentage = null
        };

        // Act
        var result = _validationService.ValidateSalesDiscountCalculation(request);

        // Assert
        result.Should().NotBeNull();
        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain("Original price must be greater than zero");
    }

    [Theory]
    [InlineData(-1.00)]
    [InlineData(-50.00)]
    [InlineData(100.01)]
    [InlineData(150.00)]
    public void ValidateSalesDiscountCalculation_WithInvalidDiscountPercentage_ReturnsInvalid(decimal discountPercentage)
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = 100.00m,
            DiscountPercentage = discountPercentage,
            TaxPercentage = null
        };

        // Act
        var result = _validationService.ValidateSalesDiscountCalculation(request);

        // Assert
        result.Should().NotBeNull();
        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain("Discount percentage must be between 0 and 100");
    }

    [Theory]
    [InlineData(-1.00)]
    [InlineData(-10.00)]
    public void ValidateSalesDiscountCalculation_WithNegativeTaxPercentage_ReturnsInvalid(decimal taxPercentage)
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = 100.00m,
            DiscountPercentage = 20.00m,
            TaxPercentage = taxPercentage
        };

        // Act
        var result = _validationService.ValidateSalesDiscountCalculation(request);

        // Assert
        result.Should().NotBeNull();
        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain("Tax percentage cannot be negative");
    }

    [Theory]
    [InlineData(50.01)]
    [InlineData(100.00)]
    [InlineData(200.00)]
    public void ValidateSalesDiscountCalculation_WithExcessiveTaxPercentage_ReturnsInvalid(decimal taxPercentage)
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = 100.00m,
            DiscountPercentage = 20.00m,
            TaxPercentage = taxPercentage
        };

        // Act
        var result = _validationService.ValidateSalesDiscountCalculation(request);

        // Assert
        result.Should().NotBeNull();
        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain("Tax percentage cannot exceed 50%");
    }

    [Theory]
    [InlineData(0.01, 20.00, null)]
    [InlineData(100.00, 0.00, null)]
    [InlineData(100.00, 100.00, null)]
    [InlineData(100.00, 20.00, 0.00)]
    [InlineData(100.00, 20.00, 50.00)]
    public void ValidateSalesDiscountCalculation_WithBoundaryValues_ReturnsValid(double originalPrice, double discountPercentage, double? taxPercentage)
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = originalPrice == 0 ? 0.01m : (decimal)originalPrice, // Adjust for zero price test
            DiscountPercentage = (decimal)discountPercentage,
            TaxPercentage = taxPercentage.HasValue ? (decimal?)taxPercentage.Value : null
        };

        // Act
        var result = _validationService.ValidateSalesDiscountCalculation(request);

        // Assert
        result.Should().NotBeNull();
        result.IsValid.Should().BeTrue();
        result.Errors.Should().BeEmpty();
    }

    [Theory]
    [InlineData(999999999, 20.00, null)]
    [InlineData(1000000.00, 20.00, null)]
    public void ValidateSalesDiscountCalculation_WithExtremelyLargeValues_ReturnsInvalid(decimal originalPrice, decimal discountPercentage, decimal? taxPercentage)
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = originalPrice,
            DiscountPercentage = discountPercentage,
            TaxPercentage = taxPercentage
        };

        // Act
        var result = _validationService.ValidateSalesDiscountCalculation(request);

        // Assert
        result.Should().NotBeNull();
        result.IsValid.Should().BeFalse();
        result.Errors.Should().Contain("Original price is too large for calculation");
    }

    [Fact]
    public void ValidateSalesDiscountCalculation_WithMultipleErrors_ReturnsAllErrors()
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = -10.00m,
            DiscountPercentage = 150.00m,
            TaxPercentage = -5.00m
        };

        // Act
        var result = _validationService.ValidateSalesDiscountCalculation(request);

        // Assert
        result.Should().NotBeNull();
        result.IsValid.Should().BeFalse();
        result.Errors.Should().HaveCount(3);
        result.Errors.Should().Contain("Original price must be greater than zero");
        result.Errors.Should().Contain("Discount percentage must be between 0 and 100");
        result.Errors.Should().Contain("Tax percentage cannot be negative");
    }

    #endregion

    #region Edge Cases and Precision Tests

    [Theory]
    [InlineData(0.01, 0.01)] // Very small values
    [InlineData(999.99, 99.99)] // Large but valid values
    [InlineData(33.33, 33.33)] // Repeating decimals
    [InlineData(123.456, 12.345)] // High precision
    public void ValidateSalesDiscountCalculation_WithPrecisionValues_ReturnsValid(decimal originalPrice, decimal discountPercentage)
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = originalPrice,
            DiscountPercentage = discountPercentage,
            TaxPercentage = 8.25m
        };

        // Act
        var result = _validationService.ValidateSalesDiscountCalculation(request);

        // Assert
        result.Should().NotBeNull();
        result.IsValid.Should().BeTrue();
        result.Errors.Should().BeEmpty();
    }

    [Theory]
    [InlineData(0.001, 0.001)] // Very small values
    [InlineData(999999.99, 99.999)] // Very large values
    [InlineData(33.333333, 33.333333)] // Many decimal places
    public void ValidatePercentageCalculation_WithPrecisionValues_ReturnsValid(decimal value, decimal percentage)
    {
        // Arrange
        var request = new PercentageCalculationRequest
        {
            Value = value,
            Percentage = percentage,
            CalculationType = "find_percentage"
        };

        // Act
        var result = _validationService.ValidatePercentageCalculation(request);

        // Assert
        result.Should().NotBeNull();
        result.IsValid.Should().BeTrue();
        result.Errors.Should().BeEmpty();
    }

    #endregion

    #region Performance and Stress Tests

    [Fact]
    public void ValidatePercentageCalculation_WithManyValidations_PerformsEfficiently()
    {
        // Arrange
        var request = new PercentageCalculationRequest
        {
            Value = 25,
            Percentage = 100,
            CalculationType = "find_percentage"
        };

        var stopwatch = System.Diagnostics.Stopwatch.StartNew();

        // Act
        for (int i = 0; i < 1000; i++)
        {
            _validationService.ValidatePercentageCalculation(request);
        }

        stopwatch.Stop();

        // Assert
        stopwatch.ElapsedMilliseconds.Should().BeLessThan(100); // Should complete 1000 validations in under 100ms
    }

    [Fact]
    public void ValidateSalesDiscountCalculation_WithManyValidations_PerformsEfficiently()
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = 100.00m,
            DiscountPercentage = 20.00m,
            TaxPercentage = 8.25m
        };

        var stopwatch = System.Diagnostics.Stopwatch.StartNew();

        // Act
        for (int i = 0; i < 1000; i++)
        {
            _validationService.ValidateSalesDiscountCalculation(request);
        }

        stopwatch.Stop();

        // Assert
        stopwatch.ElapsedMilliseconds.Should().BeLessThan(100); // Should complete 1000 validations in under 100ms
    }

    #endregion
}