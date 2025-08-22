using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;
using Moq;
using FluentAssertions;
using ToolMatic.Api.Controllers;
using ToolMatic.Api.Models;
using ToolMatic.Api.Services;
using Xunit;

namespace ToolMatic.Api.Tests.Controllers;

public class PercentageControllerTests
{
    private readonly Mock<ICalculationService> _mockCalculationService;
    private readonly Mock<ILogger<PercentageController>> _mockLogger;
    private readonly PercentageController _controller;

    public PercentageControllerTests()
    {
        _mockCalculationService = new Mock<ICalculationService>();
        _mockLogger = new Mock<ILogger<PercentageController>>();
        _controller = new PercentageController(_mockCalculationService.Object, _mockLogger.Object);
    }

    #region Calculate Endpoint Tests

    [Fact]
    public void Calculate_WithValidRequest_ReturnsOkResult()
    {
        // Arrange
        var request = new PercentageCalculationRequest
        {
            Value = 25,
            Percentage = 100,
            CalculationType = "find_percentage"
        };

        var expectedResponse = new PercentageCalculationResponse
        {
            Result = 25,
            Formula = "(25 ÷ 100) × 100 = 25%",
            Explanation = "25 is 25% of 100",
            Success = true
        };

        _mockCalculationService
            .Setup(s => s.CalculatePercentage(request))
            .Returns(expectedResponse);

        // Act
        var result = _controller.Calculate(request);

        // Assert
        result.Should().BeOfType<ActionResult<PercentageCalculationResponse>>();
        var okResult = result.Result.Should().BeOfType<OkObjectResult>().Subject;
        var response = okResult.Value.Should().BeOfType<PercentageCalculationResponse>().Subject;
        
        response.Success.Should().BeTrue();
        response.Result.Should().Be(25);
        response.Formula.Should().Be("(25 ÷ 100) × 100 = 25%");
        response.Explanation.Should().Be("25 is 25% of 100");
    }

    [Fact]
    public void Calculate_WithInvalidRequest_ReturnsBadRequest()
    {
        // Arrange
        var request = new PercentageCalculationRequest
        {
            Value = -1,
            Percentage = 0,
            CalculationType = "invalid_type"
        };

        var expectedResponse = new PercentageCalculationResponse
        {
            Success = false,
            ErrorMessage = "Invalid calculation type or values"
        };

        _mockCalculationService
            .Setup(s => s.CalculatePercentage(request))
            .Returns(expectedResponse);

        // Act
        var result = _controller.Calculate(request);

        // Assert
        result.Should().BeOfType<ActionResult<PercentageCalculationResponse>>();
        var badRequestResult = result.Result.Should().BeOfType<BadRequestObjectResult>().Subject;
        var response = badRequestResult.Value.Should().BeOfType<PercentageCalculationResponse>().Subject;
        
        response.Success.Should().BeFalse();
        response.ErrorMessage.Should().Be("Invalid calculation type or values");
    }

    [Fact]
    public void Calculate_WithNullRequest_ReturnsBadRequest()
    {
        // Arrange
        PercentageCalculationRequest? request = null;

        var expectedResponse = new PercentageCalculationResponse
        {
            Success = false,
            ErrorMessage = "Request cannot be null"
        };

        _mockCalculationService
            .Setup(s => s.CalculatePercentage(request))
            .Returns(expectedResponse);

        // Act
        var result = _controller.Calculate(request);

        // Assert
        result.Should().BeOfType<ActionResult<PercentageCalculationResponse>>();
        var badRequestResult = result.Result.Should().BeOfType<BadRequestObjectResult>().Subject;
        var response = badRequestResult.Value.Should().BeOfType<PercentageCalculationResponse>().Subject;
        
        response.Success.Should().BeFalse();
        response.ErrorMessage.Should().Be("Request cannot be null");
    }

    [Fact]
    public void Calculate_WhenServiceThrowsException_ReturnsInternalServerError()
    {
        // Arrange
        var request = new PercentageCalculationRequest
        {
            Value = 25,
            Percentage = 100,
            CalculationType = "find_percentage"
        };

        _mockCalculationService
            .Setup(s => s.CalculatePercentage(request))
            .Throws(new Exception("Database connection failed"));

        // Act
        var result = _controller.Calculate(request);

        // Assert
        result.Should().BeOfType<ActionResult<PercentageCalculationResponse>>();
        var statusCodeResult = result.Result.Should().BeOfType<ObjectResult>().Subject;
        statusCodeResult.StatusCode.Should().Be(500);
        
        var response = statusCodeResult.Value.Should().BeOfType<PercentageCalculationResponse>().Subject;
        response.Success.Should().BeFalse();
        response.ErrorMessage.Should().Be("An unexpected error occurred during calculation");
    }

    [Theory]
    [InlineData("find_percentage", 25, 100)]
    [InlineData("find_value", 25, 100)]
    [InlineData("find_total", 25, 25)]
    public void Calculate_WithDifferentCalculationTypes_CallsServiceCorrectly(string calculationType, decimal value, decimal percentage)
    {
        // Arrange
        var request = new PercentageCalculationRequest
        {
            Value = value,
            Percentage = percentage,
            CalculationType = calculationType
        };

        var expectedResponse = new PercentageCalculationResponse
        {
            Result = 25,
            Success = true
        };

        _mockCalculationService
            .Setup(s => s.CalculatePercentage(request))
            .Returns(expectedResponse);

        // Act
        var result = _controller.Calculate(request);

        // Assert
        _mockCalculationService.Verify(s => s.CalculatePercentage(request), Times.Once);
        result.Should().BeOfType<ActionResult<PercentageCalculationResponse>>();
        var okResult = result.Result.Should().BeOfType<OkObjectResult>().Subject;
        var response = okResult.Value.Should().BeOfType<PercentageCalculationResponse>().Subject;
        response.Success.Should().BeTrue();
    }

    #endregion

    #region GetCalculationTypes Endpoint Tests

    [Fact]
    public void GetCalculationTypes_ReturnsCorrectCalculationTypes()
    {
        // Act
        var result = _controller.GetCalculationTypes();

        // Assert
        result.Should().BeOfType<ActionResult<object>>();
        var okResult = result.Result.Should().BeOfType<OkObjectResult>().Subject;
        
        var response = okResult.Value;
        response.Should().NotBeNull();
        
        // Verify the response contains the expected structure
        var responseType = response!.GetType();
        var calculationTypesProperty = responseType.GetProperty("CalculationTypes");
        calculationTypesProperty.Should().NotBeNull();
    }

    [Fact]
    public void GetCalculationTypes_ReturnsThreeCalculationTypes()
    {
        // Act
        var result = _controller.GetCalculationTypes();

        // Assert
        var okResult = result.Result.Should().BeOfType<OkObjectResult>().Subject;
        var response = okResult.Value;
        
        // Use reflection to access the anonymous type
        var calculationTypesProperty = response!.GetType().GetProperty("CalculationTypes");
        var calculationTypes = calculationTypesProperty!.GetValue(response) as Array;
        
        calculationTypes.Should().NotBeNull();
        calculationTypes!.Length.Should().Be(3);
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
        
        serviceName.Should().Be("Percentage Calculator");
    }

    #endregion

    #region Edge Cases and Boundary Tests

    [Theory]
    [InlineData(0, 100, "find_percentage")]
    [InlineData(100, 0, "find_value")]
    [InlineData(999999999, 1, "find_percentage")]
    [InlineData(0.01, 0.01, "find_total")]
    public void Calculate_WithEdgeCaseValues_HandlesCorrectly(decimal value, decimal percentage, string calculationType)
    {
        // Arrange
        var request = new PercentageCalculationRequest
        {
            Value = value,
            Percentage = percentage,
            CalculationType = calculationType
        };

        var expectedResponse = new PercentageCalculationResponse
        {
            Result = 0,
            Success = true
        };

        _mockCalculationService
            .Setup(s => s.CalculatePercentage(request))
            .Returns(expectedResponse);

        // Act
        var result = _controller.Calculate(request);

        // Assert
        _mockCalculationService.Verify(s => s.CalculatePercentage(request), Times.Once);
        result.Should().BeOfType<ActionResult<PercentageCalculationResponse>>();
    }

    #endregion
}