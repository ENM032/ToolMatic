using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;
using Moq;
using FluentAssertions;
using ToolMatic.Api.Controllers;
using ToolMatic.Api.Models;
using ToolMatic.Api.Services;
using Xunit;

namespace ToolMatic.Api.Tests.Controllers;

public class SalesControllerTests
{
    private readonly Mock<ICalculationService> _mockCalculationService;
    private readonly Mock<ILogger<SalesController>> _mockLogger;
    private readonly SalesController _controller;

    public SalesControllerTests()
    {
        _mockCalculationService = new Mock<ICalculationService>();
        _mockLogger = new Mock<ILogger<SalesController>>();
        _controller = new SalesController(_mockCalculationService.Object, _mockLogger.Object);
    }

    #region CalculateDiscount Endpoint Tests

    [Fact]
    public void CalculateDiscount_WithValidRequest_ReturnsOkResult()
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = 100.00m,
            DiscountPercentage = 20.00m,
            TaxPercentage = 8.25m
        };

        var expectedResponse = new SalesDiscountResponse
        {
            OriginalPrice = 100.00m,
            DiscountAmount = 20.00m,
            DiscountedPrice = 80.00m,
            TaxAmount = 6.60m,
            FinalPrice = 86.60m,
            TotalSavings = 13.40m,
            Formula = "Original: $100.00 - Discount: $20.00 (20%) = $80.00 + Tax: $6.60 (8.25%) = $86.60",
            Success = true
        };

        _mockCalculationService
            .Setup(s => s.CalculateSalesDiscount(request))
            .Returns(expectedResponse);

        // Act
        var result = _controller.CalculateDiscount(request);

        // Assert
        result.Should().BeOfType<ActionResult<SalesDiscountResponse>>();
        var okResult = result.Result.Should().BeOfType<OkObjectResult>().Subject;
        var response = okResult.Value.Should().BeOfType<SalesDiscountResponse>().Subject;
        
        response.Success.Should().BeTrue();
        response.OriginalPrice.Should().Be(100.00m);
        response.DiscountAmount.Should().Be(20.00m);
        response.FinalPrice.Should().Be(86.60m);
        response.TotalSavings.Should().Be(13.40m);
    }

    [Fact]
    public void CalculateDiscount_WithoutTax_ReturnsCorrectResult()
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = 50.00m,
            DiscountPercentage = 10.00m,
            TaxPercentage = null
        };

        var expectedResponse = new SalesDiscountResponse
        {
            OriginalPrice = 50.00m,
            DiscountAmount = 5.00m,
            DiscountedPrice = 45.00m,
            TaxAmount = null,
            FinalPrice = 45.00m,
            TotalSavings = 5.00m,
            Formula = "Original: $50.00 - Discount: $5.00 (10%) = $45.00",
            Success = true
        };

        _mockCalculationService
            .Setup(s => s.CalculateSalesDiscount(request))
            .Returns(expectedResponse);

        // Act
        var result = _controller.CalculateDiscount(request);

        // Assert
        result.Should().BeOfType<ActionResult<SalesDiscountResponse>>();
        var okResult = result.Result.Should().BeOfType<OkObjectResult>().Subject;
        var response = okResult.Value.Should().BeOfType<SalesDiscountResponse>().Subject;
        
        response.Success.Should().BeTrue();
        response.TaxAmount.Should().BeNull();
        response.FinalPrice.Should().Be(45.00m);
    }

    [Fact]
    public void CalculateDiscount_WithInvalidRequest_ReturnsBadRequest()
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = -10.00m,
            DiscountPercentage = 150.00m,
            TaxPercentage = -5.00m
        };

        var expectedResponse = new SalesDiscountResponse
        {
            Success = false,
            ErrorMessage = "Original price must be positive; Discount percentage must be between 0 and 100; Tax percentage cannot be negative"
        };

        _mockCalculationService
            .Setup(s => s.CalculateSalesDiscount(request))
            .Returns(expectedResponse);

        // Act
        var result = _controller.CalculateDiscount(request);

        // Assert
        result.Should().BeOfType<ActionResult<SalesDiscountResponse>>();
        var badRequestResult = result.Result.Should().BeOfType<BadRequestObjectResult>().Subject;
        var response = badRequestResult.Value.Should().BeOfType<SalesDiscountResponse>().Subject;
        
        response.Success.Should().BeFalse();
        response.ErrorMessage.Should().Contain("Original price must be positive");
    }

    [Fact]
    public void CalculateDiscount_WhenServiceThrowsException_ReturnsInternalServerError()
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = 100.00m,
            DiscountPercentage = 20.00m
        };

        _mockCalculationService
            .Setup(s => s.CalculateSalesDiscount(request))
            .Throws(new Exception("Database connection failed"));

        // Act
        var result = _controller.CalculateDiscount(request);

        // Assert
        result.Should().BeOfType<ActionResult<SalesDiscountResponse>>();
        var statusCodeResult = result.Result.Should().BeOfType<ObjectResult>().Subject;
        statusCodeResult.StatusCode.Should().Be(500);
        
        var response = statusCodeResult.Value.Should().BeOfType<SalesDiscountResponse>().Subject;
        response.Success.Should().BeFalse();
        response.ErrorMessage.Should().Be("An unexpected error occurred during calculation");
    }

    [Theory]
    [InlineData(0.01, 1)]
    [InlineData(999999.99, 99.99)]
    [InlineData(100, 0)]
    [InlineData(100, 100)]
    public void CalculateDiscount_WithEdgeCaseValues_HandlesCorrectly(decimal originalPrice, decimal discountPercentage)
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = originalPrice,
            DiscountPercentage = discountPercentage
        };

        var expectedResponse = new SalesDiscountResponse
        {
            Success = true,
            OriginalPrice = originalPrice,
            DiscountAmount = originalPrice * (discountPercentage / 100),
            FinalPrice = originalPrice - (originalPrice * (discountPercentage / 100))
        };

        _mockCalculationService
            .Setup(s => s.CalculateSalesDiscount(request))
            .Returns(expectedResponse);

        // Act
        var result = _controller.CalculateDiscount(request);

        // Assert
        _mockCalculationService.Verify(s => s.CalculateSalesDiscount(request), Times.Once);
        result.Should().BeOfType<ActionResult<SalesDiscountResponse>>();
        var okResult = result.Result.Should().BeOfType<OkObjectResult>().Subject;
        var response = okResult.Value.Should().BeOfType<SalesDiscountResponse>().Subject;
        response.Success.Should().BeTrue();
    }

    #endregion

    #region CompareDiscounts Endpoint Tests

    [Fact]
    public void CompareDiscounts_WithValidRequest_ReturnsMultipleScenarios()
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = 100.00m,
            TaxPercentage = 8.25m
        };

        // Mock multiple calls for different discount percentages
        var discountPercentages = new[] { 10, 15, 20, 25, 30, 40, 50 };
        foreach (var discount in discountPercentages)
        {
            var mockRequest = new SalesDiscountRequest
            {
                OriginalPrice = request.OriginalPrice,
                DiscountPercentage = discount,
                TaxPercentage = request.TaxPercentage
            };

            var mockResponse = new SalesDiscountResponse
            {
                Success = true,
                DiscountAmount = request.OriginalPrice * (discount / 100m),
                FinalPrice = request.OriginalPrice - (request.OriginalPrice * (discount / 100m)),
                TotalSavings = request.OriginalPrice * (discount / 100m)
            };

            _mockCalculationService
                .Setup(s => s.CalculateSalesDiscount(It.Is<SalesDiscountRequest>(r => 
                    r.OriginalPrice == mockRequest.OriginalPrice && 
                    r.DiscountPercentage == mockRequest.DiscountPercentage &&
                    r.TaxPercentage == mockRequest.TaxPercentage)))
                .Returns(mockResponse);
        }

        // Act
        var result = _controller.CompareDiscounts(request);

        // Assert
        result.Should().BeOfType<ActionResult<object>>();
        var okResult = result.Result.Should().BeOfType<OkObjectResult>().Subject;
        var response = okResult.Value;
        
        response.Should().NotBeNull();
        
        // Verify the response structure
        var responseType = response!.GetType();
        responseType.GetProperty("OriginalPrice").Should().NotBeNull();
        responseType.GetProperty("TaxPercentage").Should().NotBeNull();
        responseType.GetProperty("Comparisons").Should().NotBeNull();
        responseType.GetProperty("Success").Should().NotBeNull();
    }

    [Fact]
    public void CompareDiscounts_WithNullRequest_ReturnsBadRequest()
    {
        // Act
        var result = _controller.CompareDiscounts(null);

        // Assert
        result.Should().BeOfType<ActionResult<object>>();
        var badRequestResult = result.Result.Should().BeOfType<BadRequestObjectResult>().Subject;
        
        var response = badRequestResult.Value;
        var responseType = response!.GetType();
        var successProperty = responseType.GetProperty("Success");
        var success = (bool)successProperty!.GetValue(response)!;
        success.Should().BeFalse();
    }

    [Fact]
    public void CompareDiscounts_WithZeroPrice_ReturnsBadRequest()
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = 0,
            TaxPercentage = 8.25m
        };

        // Act
        var result = _controller.CompareDiscounts(request);

        // Assert
        result.Should().BeOfType<ActionResult<object>>();
        var badRequestResult = result.Result.Should().BeOfType<BadRequestObjectResult>().Subject;
        
        var response = badRequestResult.Value;
        var responseType = response!.GetType();
        var errorMessageProperty = responseType.GetProperty("ErrorMessage");
        var errorMessage = errorMessageProperty!.GetValue(response) as string;
        errorMessage.Should().Be("Invalid original price");
    }

    [Fact]
    public void CompareDiscounts_WhenServiceThrowsException_ReturnsInternalServerError()
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = 100.00m
        };

        _mockCalculationService
            .Setup(s => s.CalculateSalesDiscount(It.IsAny<SalesDiscountRequest>()))
            .Throws(new Exception("Service unavailable"));

        // Act
        var result = _controller.CompareDiscounts(request);

        // Assert
        result.Should().BeOfType<ActionResult<object>>();
        var statusCodeResult = result.Result.Should().BeOfType<ObjectResult>().Subject;
        statusCodeResult.StatusCode.Should().Be(500);
    }

    #endregion

    #region GetCommonDiscounts Endpoint Tests

    [Fact]
    public void GetCommonDiscounts_ReturnsCorrectDiscountInformation()
    {
        // Act
        var result = _controller.GetCommonDiscounts();

        // Assert
        result.Should().BeOfType<ActionResult<object>>();
        var okResult = result.Result.Should().BeOfType<OkObjectResult>().Subject;
        
        var response = okResult.Value;
        response.Should().NotBeNull();
        
        // Verify the response contains expected properties
        var responseType = response!.GetType();
        responseType.GetProperty("CommonDiscounts").Should().NotBeNull();
        responseType.GetProperty("TaxRates").Should().NotBeNull();
    }

    [Fact]
    public void GetCommonDiscounts_ReturnsSevenDiscountLevels()
    {
        // Act
        var result = _controller.GetCommonDiscounts();

        // Assert
        var okResult = result.Result.Should().BeOfType<OkObjectResult>().Subject;
        var response = okResult.Value;
        
        var commonDiscountsProperty = response!.GetType().GetProperty("CommonDiscounts");
        var commonDiscounts = commonDiscountsProperty!.GetValue(response) as Array;
        
        commonDiscounts.Should().NotBeNull();
        commonDiscounts!.Length.Should().Be(7);
    }

    [Fact]
    public void GetCommonDiscounts_ReturnsFourTaxRates()
    {
        // Act
        var result = _controller.GetCommonDiscounts();

        // Assert
        var okResult = result.Result.Should().BeOfType<OkObjectResult>().Subject;
        var response = okResult.Value;
        
        var taxRatesProperty = response!.GetType().GetProperty("TaxRates");
        var taxRates = taxRatesProperty!.GetValue(response) as Array;
        
        taxRates.Should().NotBeNull();
        taxRates!.Length.Should().Be(4);
    }

    #endregion

    #region HealthCheck Endpoint Tests

    [Fact]
    public void HealthCheck_ReturnsHealthyStatus()
    {
        // Act
        var result = _controller.HealthCheck();

        // Assert
        result.Should().BeOfType<ActionResult<object>>();
        var okResult = result.Result.Should().BeOfType<OkObjectResult>().Subject;
        
        var response = okResult.Value;
        response.Should().NotBeNull();
        
        // Verify the response contains expected properties
        var responseType = response!.GetType();
        responseType.GetProperty("Service").Should().NotBeNull();
        responseType.GetProperty("Status").Should().NotBeNull();
        responseType.GetProperty("Timestamp").Should().NotBeNull();
        responseType.GetProperty("Version").Should().NotBeNull();
    }

    [Fact]
    public void HealthCheck_ReturnsCorrectServiceName()
    {
        // Act
        var result = _controller.HealthCheck();

        // Assert
        var okResult = result.Result.Should().BeOfType<OkObjectResult>().Subject;
        var response = okResult.Value;
        
        var serviceProperty = response!.GetType().GetProperty("Service");
        var serviceName = serviceProperty!.GetValue(response) as string;
        
        serviceName.Should().Be("Sales Discount Calculator");
    }

    [Fact]
    public void HealthCheck_ReturnsCurrentTimestamp()
    {
        // Arrange
        var beforeCall = DateTime.UtcNow;
        
        // Act
        var result = _controller.HealthCheck();
        
        // Arrange
        var afterCall = DateTime.UtcNow;

        // Assert
        var okResult = result.Result.Should().BeOfType<OkObjectResult>().Subject;
        var response = okResult.Value;
        
        var timestampProperty = response!.GetType().GetProperty("Timestamp");
        var timestamp = (DateTime)timestampProperty!.GetValue(response)!;
        
        timestamp.Should().BeOnOrAfter(beforeCall);
        timestamp.Should().BeOnOrBefore(afterCall);
    }

    #endregion

    #region Integration and Performance Tests

    [Theory]
    [InlineData(1000000, 50)] // Large price with high discount
    [InlineData(0.01, 0.01)]  // Very small values
    [InlineData(99999.99, 99.99)] // High precision values
    public void CalculateDiscount_WithVariousScales_PerformsCorrectly(decimal originalPrice, decimal discountPercentage)
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = originalPrice,
            DiscountPercentage = discountPercentage,
            TaxPercentage = 8.25m
        };

        var expectedResponse = new SalesDiscountResponse
        {
            Success = true,
            OriginalPrice = originalPrice
        };

        _mockCalculationService
            .Setup(s => s.CalculateSalesDiscount(request))
            .Returns(expectedResponse);

        // Act
        var result = _controller.CalculateDiscount(request);

        // Assert
        result.Should().BeOfType<ActionResult<SalesDiscountResponse>>();
        _mockCalculationService.Verify(s => s.CalculateSalesDiscount(request), Times.Once);
    }

    #endregion
}