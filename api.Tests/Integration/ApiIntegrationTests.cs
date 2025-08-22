using FluentAssertions;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using System.Net;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using ToolMatic.Api.Models;
using Xunit;

namespace ToolMatic.Api.Tests.Integration;

public class ApiIntegrationTests : IClassFixture<WebApplicationFactory<Program>>, IDisposable
{
    private readonly WebApplicationFactory<Program> _factory;
    private readonly HttpClient _client;
    private readonly JsonSerializerOptions _jsonOptions;

    public ApiIntegrationTests(WebApplicationFactory<Program> factory)
    {
        _factory = factory;
        _client = _factory.CreateClient();
        _jsonOptions = new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
            WriteIndented = true
        };
    }

    #region Percentage Controller Integration Tests

    [Fact]
    public async Task PercentageController_Calculate_FindPercentage_ReturnsCorrectResult()
    {
        // Arrange
        var request = new PercentageCalculationRequest
        {
            Value = 25,
            Percentage = 100,
            CalculationType = "find_percentage"
        };

        // Act
        var response = await _client.PostAsJsonAsync("/api/percentage/calculate", request, _jsonOptions);
        var result = await response.Content.ReadFromJsonAsync<PercentageCalculationResponse>(_jsonOptions);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        result.Should().NotBeNull();
        result.Success.Should().BeTrue();
        result.Result.Should().Be(25);
        result.Formula.Should().Be("(25 ÷ 100) × 100 = 25%");
        result.Explanation.Should().Be("25 is 25% of 100");
    }

    [Fact]
    public async Task PercentageController_Calculate_FindValue_ReturnsCorrectResult()
    {
        // Arrange
        var request = new PercentageCalculationRequest
        {
            Value = 100,
            Percentage = 25,
            CalculationType = "find_value"
        };

        // Act
        var response = await _client.PostAsJsonAsync("/api/percentage/calculate", request, _jsonOptions);
        var result = await response.Content.ReadFromJsonAsync<PercentageCalculationResponse>(_jsonOptions);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        result.Should().NotBeNull();
        result.Success.Should().BeTrue();
        result.Result.Should().Be(25);
        result.Formula.Should().Be("(25 ÷ 100) × 100 = 25");
        result.Explanation.Should().Be("25% of 100 is 25");
    }

    [Fact]
    public async Task PercentageController_Calculate_FindTotal_ReturnsCorrectResult()
    {
        // Arrange
        var request = new PercentageCalculationRequest
        {
            Value = 25,
            Percentage = 25,
            CalculationType = "find_total"
        };

        // Act
        var response = await _client.PostAsJsonAsync("/api/percentage/calculate", request, _jsonOptions);
        var result = await response.Content.ReadFromJsonAsync<PercentageCalculationResponse>(_jsonOptions);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        result.Should().NotBeNull();
        result.Success.Should().BeTrue();
        result.Result.Should().Be(100);
        result.Formula.Should().Be("25 ÷ (25 ÷ 100) = 100");
        result.Explanation.Should().Be("If 25 is 25% of the total, then the total is 100");
    }

    [Fact]
    public async Task PercentageController_Calculate_WithInvalidRequest_ReturnsBadRequest()
    {
        // Arrange
        var request = new PercentageCalculationRequest
        {
            Value = -1,
            Percentage = 0,
            CalculationType = "invalid_type"
        };

        // Act
        var response = await _client.PostAsJsonAsync("/api/percentage/calculate", request, _jsonOptions);
        var result = await response.Content.ReadFromJsonAsync<PercentageCalculationResponse>(_jsonOptions);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        result.Should().NotBeNull();
        result.Success.Should().BeFalse();
        result.ErrorMessage.Should().NotBeNullOrEmpty();
    }

    [Fact]
    public async Task PercentageController_GetTypes_ReturnsCalculationTypes()
    {
        // Act
        var response = await _client.GetAsync("/api/percentage/types");
        var result = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        result.Should().NotBeNullOrEmpty();
        
        var typesData = JsonSerializer.Deserialize<JsonElement>(result, _jsonOptions);
        typesData.TryGetProperty("calculationTypes", out var calculationTypes).Should().BeTrue();
        
        var typeArray = calculationTypes.EnumerateArray().ToArray();
        typeArray.Should().HaveCount(3);
        
        // Verify all calculation types are present
        var typeNames = typeArray.Select(t => t.GetProperty("type").GetString()).ToArray();
        typeNames.Should().Contain("find_percentage");
        typeNames.Should().Contain("find_value");
        typeNames.Should().Contain("find_total");
    }

    [Fact]
    public async Task PercentageController_Health_ReturnsHealthy()
    {
        // Act
        var response = await _client.GetAsync("/api/percentage/health");
        var result = await response.Content.ReadFromJsonAsync<JsonElement>(_jsonOptions);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        result.TryGetProperty("service", out var service).Should().BeTrue();
        service.GetString().Should().Be("Percentage Calculator");
        
        result.TryGetProperty("status", out var status).Should().BeTrue();
        status.GetString().Should().Be("Healthy");
        
        result.TryGetProperty("version", out var version).Should().BeTrue();
        version.GetString().Should().Be("1.0.0");
    }

    #endregion

    #region Sales Controller Integration Tests

    [Fact]
    public async Task SalesController_CalculateDiscount_WithoutTax_ReturnsCorrectResult()
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = 100.00m,
            DiscountPercentage = 20.00m,
            TaxPercentage = null
        };

        // Act
        var response = await _client.PostAsJsonAsync("/api/sales/discount", request, _jsonOptions);
        var result = await response.Content.ReadFromJsonAsync<SalesDiscountResponse>(_jsonOptions);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        result.Should().NotBeNull();
        result.Success.Should().BeTrue();
        result.OriginalPrice.Should().Be(100.00m);
        result.DiscountAmount.Should().Be(20.00m);
        result.DiscountedPrice.Should().Be(80.00m);
        result.TaxAmount.Should().BeNull();
        result.FinalPrice.Should().Be(80.00m);
        result.TotalSavings.Should().Be(20.00m);
    }

    [Fact]
    public async Task SalesController_CalculateDiscount_WithTax_ReturnsCorrectResult()
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = 100.00m,
            DiscountPercentage = 20.00m,
            TaxPercentage = 8.25m
        };

        // Act
        var response = await _client.PostAsJsonAsync("/api/sales/discount", request, _jsonOptions);
        var result = await response.Content.ReadFromJsonAsync<SalesDiscountResponse>(_jsonOptions);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        result.Should().NotBeNull();
        result.Success.Should().BeTrue();
        result.OriginalPrice.Should().Be(100.00m);
        result.DiscountAmount.Should().Be(20.00m);
        result.DiscountedPrice.Should().Be(80.00m);
        result.TaxAmount.Should().Be(6.60m);
        result.FinalPrice.Should().Be(86.60m);
        result.TotalSavings.Should().Be(13.40m);
    }

    [Fact]
    public async Task SalesController_CalculateDiscount_WithInvalidRequest_ReturnsBadRequest()
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = -10.00m,
            DiscountPercentage = 150.00m,
            TaxPercentage = -5.00m
        };

        // Act
        var response = await _client.PostAsJsonAsync("/api/sales/discount", request, _jsonOptions);
        var result = await response.Content.ReadFromJsonAsync<SalesDiscountResponse>(_jsonOptions);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        result.Should().NotBeNull();
        result.Success.Should().BeFalse();
        result.ErrorMessage.Should().NotBeNullOrEmpty();
    }

    [Fact]
    public async Task SalesController_CompareDiscounts_ReturnsComparisonResults()
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = 100.00m,
            DiscountPercentage = 20.00m, // This will be ignored by the API
            TaxPercentage = 8.25m
        };

        // Act
        var response = await _client.PostAsJsonAsync("/api/sales/compare", request, _jsonOptions);
        var responseContent = await response.Content.ReadAsStringAsync();
        var result = JsonSerializer.Deserialize<JsonElement>(responseContent, _jsonOptions);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        result.TryGetProperty("success", out var success).Should().BeTrue();
        success.GetBoolean().Should().BeTrue();
        
        result.TryGetProperty("originalPrice", out var originalPrice).Should().BeTrue();
        originalPrice.GetDecimal().Should().Be(100.00m);
        
        result.TryGetProperty("taxPercentage", out var taxPercentage).Should().BeTrue();
        taxPercentage.GetDecimal().Should().Be(8.25m);
        
        result.TryGetProperty("comparisons", out var comparisons).Should().BeTrue();
        var comparisonArray = comparisons.EnumerateArray().ToArray();
        comparisonArray.Should().HaveCount(7); // API returns 7 predefined discount percentages
        
        // Verify all comparisons have required properties
        foreach (var comparison in comparisonArray)
        {
            comparison.TryGetProperty("discountPercentage", out _).Should().BeTrue();
            comparison.TryGetProperty("discountAmount", out _).Should().BeTrue();
            comparison.TryGetProperty("finalPrice", out _).Should().BeTrue();
            comparison.TryGetProperty("totalSavings", out _).Should().BeTrue();
        }
    }

    [Fact]
    public async Task SalesController_CompareDiscounts_WithInvalidScenarios_ReturnsBadRequest()
    {
        // Arrange
        var request = new SalesDiscountRequest
        {
            OriginalPrice = -100.00m, // Invalid
            DiscountPercentage = 10.00m,
            TaxPercentage = 8.25m
        };

        // Act
        var response = await _client.PostAsJsonAsync("/api/sales/compare", request, _jsonOptions);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task SalesController_GetCommonDiscounts_ReturnsDiscountData()
    {
        // Act
        var response = await _client.GetAsync("/api/sales/common-discounts");
        var result = await response.Content.ReadAsStringAsync();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        result.Should().NotBeNullOrEmpty();
        
        var discountData = JsonSerializer.Deserialize<JsonElement>(result, _jsonOptions);
        discountData.TryGetProperty("commonDiscounts", out var discounts).Should().BeTrue();
        discountData.TryGetProperty("taxRates", out var taxRates).Should().BeTrue();
        
        discounts.GetArrayLength().Should().BeGreaterThan(0);
        taxRates.GetArrayLength().Should().BeGreaterThan(0);
    }

    [Fact]
    public async Task SalesController_Health_ReturnsHealthy()
    {
        // Act
        var response = await _client.GetAsync("/api/sales/health");
        var result = await response.Content.ReadFromJsonAsync<JsonElement>(_jsonOptions);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        result.TryGetProperty("service", out var service).Should().BeTrue();
        service.GetString().Should().Be("Sales Discount Calculator");
        
        result.TryGetProperty("status", out var status).Should().BeTrue();
        status.GetString().Should().Be("Healthy");
        
        result.TryGetProperty("version", out var version).Should().BeTrue();
        version.GetString().Should().Be("1.0.0");
    }

    #endregion

    #region CORS and Headers Tests

    [Fact]
    public async Task Api_WithCorsRequest_ReturnsCorrectHeaders()
    {
        // Arrange
        var request = new HttpRequestMessage(HttpMethod.Options, "/api/percentage/health");
        request.Headers.Add("Origin", "http://localhost:3000");
        request.Headers.Add("Access-Control-Request-Method", "GET");

        // Act
        var response = await _client.SendAsync(request);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NoContent);
        response.Headers.Should().ContainKey("Access-Control-Allow-Origin");
    }

    [Fact]
    public async Task Api_ReturnsJsonContentType()
    {
        // Act
        var response = await _client.GetAsync("/api/percentage/health");

        // Assert
        response.Content.Headers.ContentType?.MediaType.Should().Be("application/json");
    }

    #endregion

    #region Error Handling Tests

    [Fact]
    public async Task Api_WithMalformedJson_ReturnsBadRequest()
    {
        // Arrange
        var malformedJson = "{\"value\": \"not-a-number\", \"percentage\": 100}";
        var content = new StringContent(malformedJson, Encoding.UTF8, "application/json");

        // Act
        var response = await _client.PostAsync("/api/percentage/calculate", content);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Api_WithEmptyBody_ReturnsBadRequest()
    {
        // Arrange
        var content = new StringContent("", Encoding.UTF8, "application/json");

        // Act
        var response = await _client.PostAsync("/api/percentage/calculate", content);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Api_WithNonExistentEndpoint_ReturnsNotFound()
    {
        // Act
        var response = await _client.GetAsync("/api/nonexistent/endpoint");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Api_WithUnsupportedMethod_ReturnsMethodNotAllowed()
    {
        // Act
        var response = await _client.PutAsync("/api/percentage/health", null);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.MethodNotAllowed);
    }

    #endregion

    #region Performance Tests

    [Fact]
    public async Task Api_ConcurrentRequests_HandlesLoad()
    {
        // Arrange
        var request = new PercentageCalculationRequest
        {
            Value = 25,
            Percentage = 100,
            CalculationType = "find_percentage"
        };

        var tasks = new List<Task<HttpResponseMessage>>();
        
        // Act
        for (int i = 0; i < 10; i++)
        {
            tasks.Add(_client.PostAsJsonAsync("/api/percentage/calculate", request, _jsonOptions));
        }

        var responses = await Task.WhenAll(tasks);

        // Assert
        responses.Should().HaveCount(10);
        responses.Should().OnlyContain(r => r.StatusCode == HttpStatusCode.OK);
    }

    [Fact]
    public async Task Api_ResponseTime_IsReasonable()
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
        var response = await _client.PostAsJsonAsync("/api/percentage/calculate", request, _jsonOptions);
        
        stopwatch.Stop();

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        stopwatch.ElapsedMilliseconds.Should().BeLessThan(1000); // Should respond within 1 second
    }

    #endregion

    public void Dispose()
    {
        _client?.Dispose();
    }
}