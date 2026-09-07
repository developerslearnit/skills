# Dependency Injection Template Reference

This reference provides the canonical dependency injection architecture for configuring Microsoft Agent Framework (MAF), Azure OpenAI, `IChatClient`, domain tools, specialized agents implementing `IBaseAgent`, simulation mode, memory, telemetry, and the coordinator orchestrator.

---

## 1. `DependencyInjection.cs` Template

```csharp
namespace SolutionName.AI;

using Azure.AI.OpenAI;
using Microsoft.Agents.AI;
using Microsoft.Extensions.AI;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using SolutionName.AI.Agents;
using SolutionName.AI.Common;
using SolutionName.AI.Coordinator;
using SolutionName.AI.Evaluations;
using SolutionName.AI.Memory;
using SolutionName.AI.Telemetry;
using SolutionName.AI.Tools;

public static class DependencyInjection
{
    public static IServiceCollection AddAgentFramework(this IServiceCollection services, IConfiguration configuration)
    {
        // 1. Configure settings manually to avoid extra configuration dependency assemblies
        var endpoint = configuration["AzureOpenAI:Endpoint"] ?? string.Empty;
        var apiKey = configuration["AzureOpenAI:ApiKey"] ?? string.Empty;
        var deploymentName = configuration["AzureOpenAI:DeploymentName"] ?? "gpt-4o";
        var embeddingDeploymentName = configuration["AzureOpenAI:EmbeddingDeploymentName"] ?? "text-embedding-3-small";

        var settings = new AzureOpenAISettings
        {
            Endpoint = endpoint,
            ApiKey = apiKey,
            DeploymentName = deploymentName,
            EmbeddingDeploymentName = embeddingDeploymentName
        };

        services.AddSingleton(Options.Create(settings));

        // 2. Determine simulation mode (offline / mock testing fallback)
        bool isSimulated = string.IsNullOrWhiteSpace(apiKey) ||
                           apiKey.Contains("YOUR_AZURE_OPENAI_API_KEY", StringComparison.OrdinalIgnoreCase) ||
                           string.IsNullOrWhiteSpace(endpoint) ||
                           endpoint.Contains("your-resource", StringComparison.OrdinalIgnoreCase);

        var simulationMode = new SimulationMode(isSimulated);
        services.AddSingleton(simulationMode);

        // 3. Register IChatClient (AzureOpenAIClient / Microsoft.Extensions.AI)
        if (isSimulated)
        {
            services.AddSingleton<IChatClient>(sp => null!);
        }
        else
        {
            services.AddSingleton<AzureOpenAIClient>(sp =>
            {
                return new AzureOpenAIClient(new Uri(endpoint), new System.ClientModel.ApiKeyCredential(apiKey));
            });

            services.AddSingleton<IChatClient>(sp =>
            {
                var client = sp.GetRequiredService<AzureOpenAIClient>();
                return client.GetChatClient(deploymentName).AsIChatClient();
            });
        }

        // 4. Register Infrastructure, Telemetry & Memory services
        services.AddSingleton<ITelemetryService, TelemetryService>();
        services.AddScoped<IAgentMemoryService, AgentMemoryService>();

        // 5. Register Domain Tools
        services.AddScoped<CatalogTools>();
        services.AddScoped<CustomerTools>();
        services.AddScoped<OrderTools>();
        services.AddScoped<PricingTools>();
        services.AddScoped<ForecastTools>();
        services.AddScoped<MarketingTools>();
        services.AddScoped<ReviewTools>();
        services.AddScoped<FraudTools>();
        services.AddScoped<ImageAnalysisTools>();

        // 6. Register Specialized Autonomous Agents (IBaseAgent)
        services.AddScoped<IBaseAgent, SupportAssistantAgent>(sp => new SupportAssistantAgent(
            sp.GetService<IChatClient>(),
            sp.GetRequiredService<CustomerTools>(),
            sp.GetRequiredService<OrderTools>(),
            sp.GetRequiredService<ITelemetryService>(),
            sp.GetRequiredService<ILogger<SupportAssistantAgent>>(),
            sp.GetRequiredService<IOptions<AzureOpenAISettings>>(),
            sp.GetRequiredService<SimulationMode>()
        ));

        services.AddScoped<IBaseAgent, ContentGeneratorAgent>(sp => new ContentGeneratorAgent(
            sp.GetService<IChatClient>(),
            sp.GetRequiredService<CatalogTools>(),
            sp.GetRequiredService<MarketingTools>(),
            sp.GetRequiredService<ITelemetryService>(),
            sp.GetRequiredService<ILogger<ContentGeneratorAgent>>(),
            sp.GetRequiredService<IOptions<AzureOpenAISettings>>(),
            sp.GetRequiredService<SimulationMode>()
        ));

        services.AddScoped<IBaseAgent, OptimizationAgent>(sp => new OptimizationAgent(
            sp.GetService<IChatClient>(),
            sp.GetRequiredService<PricingTools>(),
            sp.GetRequiredService<ForecastTools>(),
            sp.GetRequiredService<CatalogTools>(),
            sp.GetRequiredService<ITelemetryService>(),
            sp.GetRequiredService<ILogger<OptimizationAgent>>(),
            sp.GetRequiredService<IOptions<AzureOpenAISettings>>(),
            sp.GetRequiredService<SimulationMode>()
        ));

        services.AddScoped<IBaseAgent, AnalyticsAgent>(sp => new AnalyticsAgent(
            sp.GetService<IChatClient>(),
            sp.GetRequiredService<PricingTools>(),
            sp.GetRequiredService<ForecastTools>(),
            sp.GetRequiredService<OrderTools>(),
            sp.GetRequiredService<ITelemetryService>(),
            sp.GetRequiredService<ILogger<AnalyticsAgent>>(),
            sp.GetRequiredService<IOptions<AzureOpenAISettings>>(),
            sp.GetRequiredService<SimulationMode>()
        ));

        // 7. Register Orchestrator & Evaluation
        services.AddScoped<AgentCoordinator>();
        services.AddScoped<IAgentEvaluationService, AgentEvaluationService>();

        return services;
    }
}
```
