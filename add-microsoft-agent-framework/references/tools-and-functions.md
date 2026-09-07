# Tools & Function Calling Reference

This reference details how to build domain-specific tool classes and expose executable C# functions to agents using `Microsoft.Extensions.AI.AIFunctionFactory`.

---

## 1. Tool Class Structure

Each tool class encapsulates domain-specific operations that agents can invoke autonomously during inference.

### `CatalogTools.cs`

```csharp
namespace SolutionName.AI.Tools;

using System.ComponentModel;
using Microsoft.Extensions.AI;
using Microsoft.Extensions.Logging;

public sealed class CatalogTools(ILogger<CatalogTools> logger)
{
    public IEnumerable<AITool> GetTools()
    {
        yield return AIFunctionFactory.Create(GetProductDetails, nameof(GetProductDetails), "Retrieves product specs, current inventory, and base price by SKU or productId.");
        yield return AIFunctionFactory.Create(SearchCatalog, nameof(SearchCatalog), "Searches product catalog using keywords, category filters, and tags.");
        yield return AIFunctionFactory.Create(UpdateProductPrice, nameof(UpdateProductPrice), "Updates the listed price for a product SKU.");
    }

    [Description("Retrieves detailed product specifications, category, and inventory levels.")]
    public async Task<string> GetProductDetails(
        [Description("The unique product ID or SKU")] string productId,
        CancellationToken cancellationToken = default)
    {
        logger.LogInformation("Tool invoked: GetProductDetails for {ProductId}", productId);
        await Task.Delay(50, cancellationToken); // Simulating database or microservice call

        return $$"""
        {
            "productId": "{{productId}}",
            "name": "Wireless Noise-Canceling Headphones",
            "category": "Electronics",
            "currentPrice": 149.99,
            "marginPercentage": 38.5,
            "stockQuantity": 84,
            "velocity": "high"
        }
        """;
    }

    [Description("Searches the catalog for products matching a query.")]
    public async Task<string> SearchCatalog(
        [Description("Keyword search phrase")] string query,
        [Description("Optional category name filter")] string? category = null,
        CancellationToken cancellationToken = default)
    {
        logger.LogInformation("Tool invoked: SearchCatalog for query '{Query}'", query);
        await Task.Delay(50, cancellationToken);

        return $$"""
        [
            { "productId": "PROD-001", "name": "Wireless Headphones", "price": 149.99 },
            { "productId": "PROD-002", "name": "Bluetooth Earbuds", "price": 79.99 }
        ]
        """;
    }

    [Description("Updates the price of a catalog product SKU.")]
    public async Task<string> UpdateProductPrice(
        [Description("Target product ID")] string productId,
        [Description("New proposed price")] decimal newPrice,
        CancellationToken cancellationToken = default)
    {
        logger.LogInformation("Tool invoked: UpdateProductPrice for {ProductId} to {Price}", productId, newPrice);
        await Task.CompletedTask;
        return $"Price updated successfully for {productId} to {newPrice:C2}.";
    }
}
```

---

## 2. Additional Specialized Tool Classes

### `PricingTools.cs`

```csharp
namespace SolutionName.AI.Tools;

using System.ComponentModel;
using Microsoft.Extensions.AI;

public sealed class PricingTools
{
    public IEnumerable<AITool> GetTools()
    {
        yield return AIFunctionFactory.Create(GetCompetitorPricing, nameof(GetCompetitorPricing), "Fetches real-time competitor prices and margin constraints for a SKU.");
    }

    [Description("Fetches competitor benchmark prices.")]
    public async Task<string> GetCompetitorPricing(
        [Description("The SKU to check")] string sku,
        CancellationToken cancellationToken = default)
    {
        await Task.CompletedTask;
        return $$"""
        {
            "sku": "{{sku}}",
            "competitorA_Price": 142.50,
            "competitorB_Price": 148.00,
            "minimumAllowedMarginPrice": 125.00
        }
        """;
    }
}
```

### `CustomerTools.cs`

```csharp
namespace SolutionName.AI.Tools;

using System.ComponentModel;
using Microsoft.Extensions.AI;

public sealed class CustomerTools
{
    public IEnumerable<AITool> GetTools()
    {
        yield return AIFunctionFactory.Create(GetCustomerProfile, nameof(GetCustomerProfile), "Retrieves lifetime value, order count, and risk index for a customer.");
    }

    [Description("Retrieves customer purchase history, churn indicators, and profile summary.")]
    public async Task<string> GetCustomerProfile(
        [Description("Customer ID")] string customerId,
        CancellationToken cancellationToken = default)
    {
        await Task.CompletedTask;
        return $$"""
        {
            "customerId": "{{customerId}}",
            "totalOrders": 14,
            "lifetimeSpend": 1840.50,
            "daysSinceLastOrder": 45,
            "sentimentScore": 0.82
        }
        """;
    }
}
```
