using FluentAssertions;
using Moq;
using ToolMatic.Api.Models;
using ToolMatic.Api.Services;
using Xunit;

namespace ToolMatic.Api.Tests.Services;

public class CalculationServiceTests
{
    private readonly Mock<IValidationService> _mockValidationService;
    private readonly CalculationService _calculationService;

    public CalculationServiceTests()
    {
        _mockValidationService = new Mock<IValidationService>();
        _calculationService = new CalculationService(_mockValidationService.Object);
    }

    #region CalculatePercentage Tests

    [Fact]
    public void CalculatePercentage_FindPercentage_ReturnsCorrectResult()
    {
        // Arrange
        var request = new PercentageCalculationRequest
        {
            Value = 25,
            Percentage = 100,
            CalculationType = "find_percentage"
        };

        var validationResult = new ValidationResult { IsValid = true };
        _mockValidationService
            .Setup(s => s.ValidatePercentageCalculation(request))
            .Returns(validationResult);

        // Act
        var result = _calculationService.CalculatePercentage(request);

        // Assert
        result.Should().NotBeNull();
        result.Success.Should().BeTrue();
        result.Result.Should().Be(25);
        result.Formula.Should().Be("(25 ÷ 100) × 100 = 25%");
        result.Explanation.Should().Be("25 is 25% of 100");
    }

    [Fact]
    public void CalculatePercentage_FindValue_ReturnsCorrectResult()
    {
        // Arrange
        var request = new PercentageCalculationRequest
        {
            Value = 100,
            Percentage = 25,
            CalculationType = "find_value"
        };

        var validationResult = new ValidationResult { IsValid = true };
        _mockValidationService
            .Setup(s => s.ValidatePercentageCalculation(request))
            .Returns(validationResult);

        // Act
        var result = _calculationService.CalculatePercentage(request);

        // Assert
        result.Should().NotBeNull();
        result.Success.Should().BeTrue();
        result.Result.Should().Be(25);
        result.Formula.Should().Be("(25 ÷ 100) × 100 = 25");
        result.Explanation.Should().Be("25% of 100 is 25");
    }

    [Fact]
    public void CalculatePercentage_FindTotal_ReturnsCorrectResult()
    {
        // Arrange
        var request = new PercentageCalculationRequest
        {
            Value = 25,
            Percentage = 25,
            CalculationType = "find_total"
        };

        var validationResult = new ValidationResult { IsValid = true };
        _mockValidationService
            .Setup(s => s.ValidatePercentageCalculation(request))
            .Returns(validationResult);

        // Act
        var result = _calculationService.CalculatePercentage(request);

        // Assert
        result.Should().NotBeNull();
        result.Success.Should().BeTrue();
        result.Result.Should().Be(100);
        result.Formula.Should().Be("25 ÷ (25 ÷ 100) = 100");
        result.Explanation.Should().Be("If 25 is 25% of the total, then the total is 100");
    }

    [Fact]
    public void CalculatePercentage_WithInvalidRequest_ReturnsError()
    {
        // Arrange
        var request = new PercentageCalculationRequest
        {
            Value = -1,
            Percentage = 0,
            CalculationType = "invalid_type"
        };

        var validationResult = new ValidationResult 
        { 
            IsValid = false,
            Errors = new List<string> { "Invalid calculation type", "Values must be positive" }
        };
        
        _mockValidationService
            .Setup(s => s.ValidatePercentageCalculation(request))
            .Returns(validationResult);

        // Act
        var result = _calculationService.CalculatePercentage(request);

        // Assert
        result.Should().NotBeNull();
        result.Success.Should().BeFalse();
        result.ErrorMessage.Should().Be("Invalid calculation type; Values must be positive");
    }

    [Theory]
    [InlineData("find_percentage", 50, 200, 25)]
    [InlineData("find_percentage", 0, 100, 0)]
    [InlineData("find_percentage", 100, 100, 100)]
    [InlineData("find_value", 200, 50, 100)]
    [InlineData("find_value", 100, 0, 0)]
    [InlineData("find_total", 50, 25, 200)]
    [InlineData("find_total", 100, 100, 100)]
    public void CalculatePercentage_WithVariousInputs_ReturnsExpectedResults(string calculationType, decimal value, decimal percentage, decimal expectedResult)
    {
        // Arrange
        var request = new PercentageCalculationRequest
        {
            Value = value,
            Percentage = percentage,
            CalculationType = calculationType
        };

        var validationResult = new ValidationResult { IsValid = true };
        _mockValidationService
            .Setup(s => s.ValidatePercentageCalculation(request))
            .Returns(validationResult);

        // Act
        var result = _calculationService.CalculatePercentage(request);

        // Assert
        result.Should().NotBeNull();
        result.Success.Should().BeTrue();
        result.Result.Should().Be(expectedResult);
    }

    [Fact]
    public void CalculatePercentage_WithUnsupportedCalculationType_ReturnsError()
    {
        // Arrange
        var request = new PercentageCalculationRequest
        {
            Value = 25,
            Percentage = 100,
            CalculationType = "unsupported_type"
        };

        var validationResult = new ValidationResult { IsValid = true };
        _mockValidationService
            .Setup(s => s.ValidatePercentageCalculation(request))
            .Returns(validationResult);

        // Act
        var result = _calculationService.CalculatePercentage(request);

        // Assert
        result.Should().NotBeNull();
        result.Success.Should().BeFalse();
        result.ErrorMessage.Should().Be("Unsupported calculation type: unsupported_type");
    }

    #endregion

    #region CalculateSalesDiscount Tests

    [Fact]
    public void CalculateSalesDiscount_WithoutTax_ReturnsCorrectResult()
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = 100.00m,
            DiscountPercentage = 20.00m,
            TaxPercentage = null
        };

        var validationResult = new ValidationResult { IsValid = true };
        _mockValidationService
            .Setup(s => s.ValidateSalesDiscountCalculation(request))
            .Returns(validationResult);

        // Act
        var result = _calculationService.CalculateSalesDiscount(request);

        // Assert
        result.Should().NotBeNull();
        result.Success.Should().BeTrue();
        result.OriginalPrice.Should().Be(100.00m);
        result.DiscountAmount.Should().Be(20.00m);
        result.DiscountedPrice.Should().Be(80.00m);
        result.TaxAmount.Should().BeNull();
        result.FinalPrice.Should().Be(80.00m);
        result.TotalSavings.Should().Be(20.00m);
        result.Formula.Should().Be("Original: $100.00 - Discount: $20.00 (20%) = $80.00");
    }

    [Fact]
    public void CalculateSalesDiscount_WithTax_ReturnsCorrectResult()
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = 100.00m,
            DiscountPercentage = 20.00m,
            TaxPercentage = 8.25m
        };

        var validationResult = new ValidationResult { IsValid = true };
        _mockValidationService
            .Setup(s => s.ValidateSalesDiscountCalculation(request))
            .Returns(validationResult);

        // Act
        var result = _calculationService.CalculateSalesDiscount(request);

        // Assert
        result.Should().NotBeNull();
        result.Success.Should().BeTrue();
        result.OriginalPrice.Should().Be(100.00m);
        result.DiscountAmount.Should().Be(20.00m);
        result.DiscountedPrice.Should().Be(80.00m);
        result.TaxAmount.Should().Be(6.60m); // 80 * 0.0825 = 6.60
        result.FinalPrice.Should().Be(86.60m); // 80 + 6.60 = 86.60
        result.TotalSavings.Should().Be(13.40m); // 100 - 86.60 = 13.40
        result.Formula.Should().Be("Original: $100.00 - Discount: $20.00 (20%) = $80.00 + Tax: $6.60 (8.25%) = $86.60");
    }

    [Fact]
    public void CalculateSalesDiscount_WithInvalidRequest_ReturnsError()
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = -10.00m,
            DiscountPercentage = 150.00m,
            TaxPercentage = -5.00m
        };

        var validationResult = new ValidationResult 
        { 
            IsValid = false,
            Errors = new List<string> 
            { 
                "Original price must be positive", 
                "Discount percentage must be between 0 and 100",
                "Tax percentage cannot be negative"
            }
        };
        
        _mockValidationService
            .Setup(s => s.ValidateSalesDiscountCalculation(request))
            .Returns(validationResult);

        // Act
        var result = _calculationService.CalculateSalesDiscount(request);

        // Assert
        result.Should().NotBeNull();
        result.Success.Should().BeFalse();
        result.ErrorMessage.Should().Be("Original price must be positive; Discount percentage must be between 0 and 100; Tax percentage cannot be negative");
    }

    [Theory]
    [InlineData(50.00, 10.00, null, 45.00, 5.00)]
    [InlineData(200.00, 25.00, null, 150.00, 50.00)]
    [InlineData(99.99, 50.00, null, 49.99, 50.00)]
    [InlineData(100.00, 0.00, null, 100.00, 0.00)]
    [InlineData(100.00, 100.00, null, 0.00, 100.00)]
    public void CalculateSalesDiscount_WithVariousDiscounts_ReturnsCorrectResults(decimal originalPrice, decimal discountPercentage, decimal? taxPercentage, decimal expectedFinalPrice, decimal expectedSavings)
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = originalPrice,
            DiscountPercentage = discountPercentage,
            TaxPercentage = taxPercentage
        };

        var validationResult = new ValidationResult { IsValid = true };
        _mockValidationService
            .Setup(s => s.ValidateSalesDiscountCalculation(request))
            .Returns(validationResult);

        // Act
        var result = _calculationService.CalculateSalesDiscount(request);

        // Assert
        result.Should().NotBeNull();
        result.Success.Should().BeTrue();
        result.FinalPrice.Should().Be(expectedFinalPrice);
        result.TotalSavings.Should().Be(expectedSavings);
    }

    [Theory]
    [InlineData(100.00, 20.00, 5.00, 84.00, 16.00)]
    [InlineData(100.00, 20.00, 10.00, 88.00, 12.00)]
    [InlineData(50.00, 30.00, 8.25, 37.89, 12.11)]
    public void CalculateSalesDiscount_WithVariousTaxRates_ReturnsCorrectResults(decimal originalPrice, decimal discountPercentage, decimal taxPercentage, decimal expectedFinalPrice, decimal expectedSavings)
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = originalPrice,
            DiscountPercentage = discountPercentage,
            TaxPercentage = taxPercentage
        };

        var validationResult = new ValidationResult { IsValid = true };
        _mockValidationService
            .Setup(s => s.ValidateSalesDiscountCalculation(request))
            .Returns(validationResult);

        // Act
        var result = _calculationService.CalculateSalesDiscount(request);

        // Assert
        result.Should().NotBeNull();
        result.Success.Should().BeTrue();
        result.FinalPrice.Should().Be(expectedFinalPrice);
        result.TotalSavings.Should().Be(expectedSavings);
    }

    #endregion

    #region Edge Cases and Precision Tests

    [Theory]
    [InlineData(0.01, 1.00)] // Very small values
    [InlineData(999999.99, 99.99)] // Very large values
    [InlineData(33.33, 33.33)] // Repeating decimals
    [InlineData(123.456, 12.345)] // High precision
    public void CalculateSalesDiscount_WithPrecisionValues_HandlesCorrectly(decimal originalPrice, decimal discountPercentage)
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = originalPrice,
            DiscountPercentage = discountPercentage,
            TaxPercentage = 8.25m
        };

        var validationResult = new ValidationResult { IsValid = true };
        _mockValidationService
            .Setup(s => s.ValidateSalesDiscountCalculation(request))
            .Returns(validationResult);

        // Act
        var result = _calculationService.CalculateSalesDiscount(request);

        // Assert
        result.Should().NotBeNull();
        result.Success.Should().BeTrue();
        result.OriginalPrice.Should().Be(originalPrice);
        
        // Verify calculations are rounded to 2 decimal places
        result.DiscountAmount.Should().Be(Math.Round(originalPrice * (discountPercentage / 100), 2));
        result.FinalPrice.Should().BeGreaterThanOrEqualTo(0);
    }

    [Fact]
    public void CalculatePercentage_WithZeroDivision_HandlesGracefully()
    {
        // Arrange
        var request = new PercentageCalculationRequest
        {
            Value = 25,
            Percentage = 0,
            CalculationType = "find_total"
        };

        var validationResult = new ValidationResult { IsValid = true };
        _mockValidationService
            .Setup(s => s.ValidatePercentageCalculation(request))
            .Returns(validationResult);

        // Act & Assert
        // This should be handled by validation, but if it gets through,
        // the service should handle division by zero gracefully
        var result = _calculationService.CalculatePercentage(request);
        
        // The result should either be handled by validation or return an error
        if (!result.Success)
        {
            result.ErrorMessage.Should().NotBeNullOrEmpty();
        }
    }

    #endregion

    #region Exception Handling Tests

    [Fact]
    public void CalculatePercentage_WhenValidationServiceThrows_ReturnsError()
    {
        // Arrange
        var request = new PercentageCalculationRequest
        {
            Value = 25,
            Percentage = 100,
            CalculationType = "find_percentage"
        };

        _mockValidationService
            .Setup(s => s.ValidatePercentageCalculation(request))
            .Throws(new Exception("Validation service error"));

        // Act
        var result = _calculationService.CalculatePercentage(request);

        // Assert
        result.Should().NotBeNull();
        result.Success.Should().BeFalse();
        result.ErrorMessage.Should().Contain("error");
    }

    [Fact]
    public void CalculateSalesDiscount_WhenValidationServiceThrows_ReturnsError()
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = 100.00m,
            DiscountPercentage = 20.00m
        };

        _mockValidationService
            .Setup(s => s.ValidateSalesDiscountCalculation(request))
            .Throws(new Exception("Validation service error"));

        // Act
        var result = _calculationService.CalculateSalesDiscount(request);

        // Assert
        result.Should().NotBeNull();
        result.Success.Should().BeFalse();
        result.ErrorMessage.Should().Contain("error");
    }

    #endregion
}