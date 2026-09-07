---
name: add-microsoft-agent-framework
description: Adds a dedicated Microsoft Agent Framework (MAF) and Azure OpenAI agent project to an existing ASP.NET Core Clean Architecture or Microservices solution. Configures IChatClient, simulation mode for offline testing, specialized autonomous agents with tool bindings, coordinator orchestration, evaluations, memory, telemetry, and central package management.
metadata:
  author: Adesina Mark Omoniyi
  version: "1.0"
  stack: "ASP.NET Core, .NET, Microsoft Agent Framework, MAF, Azure OpenAI, IChatClient, Microsoft.Agents.AI, Microsoft.Extensions.AI, Clean Architecture"
  tags:
    - dotnet
    - aspnetcore
    - microsoft-agent-framework
    - maf
    - azure-openai
    - chat-client
    - ai-agents
    - multi-agent
    - function-calling
    - simulation-mode
    - telemetry
    - memory
    - evaluations
---

# Add Microsoft Agent Framework (MAF) Project

## Purpose

Use this skill whenever adding an enterprise **Microsoft Agent Framework (MAF)** and **Azure OpenAI** multi-agent subsystem to an existing ASP.NET Core solution (whether a Clean Architecture single service or a distributed microservices system).

This skill generates a dedicated `{SolutionName}.AI` (or `{ProjectName}.AI`) project adhering to the standardized autonomous agent architecture:
* **`IBaseAgent` & Request/Response Contracts**: Strongly typed contract (`Task<AgentResponse> ExecuteAsync(AgentRequest request, CancellationToken cancellationToken)`).
* **Simulation Mode**: Built-in offline testing fallback allowing seamless development and unit testing without active Azure OpenAI credentials or costs.
* **`IChatClient` & `AzureOpenAIClient` Integration**: Modern unified AI client registration using `Microsoft.Extensions.AI` and `Microsoft.Agents.AI`.
* **Specialized Autonomous Agents**: Domain-focused agents inheriting from `BaseAgent`, combining tailored system instructions, descriptions, telemetry, and tool sets.
* **Domain Tool Execution**: Strongly-typed function calling (`AIFunctionFactory` / `AITool`) exposing C# operations directly to agents.
* **Coordinator Orchestration**: Multi-agent supervisor pattern routing user queries to the optimal specialized agent.
* **Evaluations, Memory & Telemetry**: Response quality scoring, conversation history buffering, latency, token usage, and cost tracking.

---

## Target Project Layout

The generated AI project follows this exact structure:

```text
{SolutionName}.AI/
├── Agents/
│   ├── BaseAgent.cs               # Base class handling IChatClient, instructions, tools, simulation & telemetry
│   ├── IBaseAgent.cs              # Core interface: Task<AgentResponse> ExecuteAsync(AgentRequest request, CancellationToken ct)
│   ├── ContentGeneratorAgent.cs   # Specialized domain agent example
│   ├── OptimizationAgent.cs       # Specialized domain agent example
│   ├── SupportAssistantAgent.cs   # Specialized domain agent example
│   └── AnalyticsAgent.cs          # Specialized domain agent example
├── Coordinator/
│   ├── IAgentCoordinator.cs
│   └── AgentCoordinator.cs        # Supervisor orchestrator routing intents to specialized agents
├── Evaluations/
│   ├── IAgentEvaluationService.cs
│   └── AgentEvaluationService.cs  # Hallucination, confidence, and policy compliance verification
├── Memory/
│   ├── IAgentMemoryService.cs
│   └── AgentMemoryService.cs      # Conversation state and contextual memory buffer
├── Telemetry/
│   ├── ITelemetryService.cs
│   └── TelemetryService.cs        # Metric tracking for tokens, duration, and execution success
├── Tools/
│   ├── CatalogTools.cs            # Domain tool class example
│   ├── CustomerTools.cs           # Domain tool class example
│   ├── OrderTools.cs              # Domain tool class example
│   ├── PricingTools.cs            # Domain tool class example
│   ├── ForecastTools.cs           # Domain tool class example
│   └── MarketingTools.cs          # Domain tool class example
├── Common/
│   ├── AzureOpenAISettings.cs     # Endpoint, ApiKey, DeploymentName, EmbeddingDeploymentName
│   └── SimulationMode.cs          # IsEnabled flag determining live vs simulated execution
├── DependencyInjection.cs         # ServiceCollection extension wiring everything together
└── {SolutionName}.AI.csproj
```

---

## Non-Negotiable Rules

1. **`IBaseAgent` Interface**: All specialized agents must implement:
   ```csharp
   public interface IBaseAgent
   {
       Task<AgentResponse> ExecuteAsync(
           AgentRequest request,
           CancellationToken cancellationToken = default);
   }
   ```
2. **Simulation Mode Support**: Every agent and tool MUST function in `SimulationMode` when `ApiKey` or `Endpoint` are missing or set to placeholder strings (`YOUR_AZURE_OPENAI_API_KEY`).
3. **`IChatClient` Abstraction**: Always use `Microsoft.Extensions.AI.IChatClient` for LLM completions rather than tightly coupling agent classes to concrete transport clients.
4. **Dedicated Tool Classes**: Group related function-calling methods in `Tools/` classes, exposing them via `AIFunctionFactory.Create()` or `GetTools()`.
5. **Tool Composition**: Specialized agents combine tools using `toolA.GetTools().Concat(toolB.GetTools())`.
6. **Central Package Management**: NuGet packages must be versioned in `Directory.Packages.props`.
7. **Telemetry & Logging**: Every agent execution must log duration and token metrics via `ITelemetryService` and standard `ILogger`.

---

## Required NuGet Packages

Ensure the following packages are included in `Directory.Packages.props` and referenced in the `.csproj`:

* `Azure.AI.OpenAI`
* `Microsoft.Agents.AI.OpenAI`
* `Microsoft.Extensions.AI.OpenAI`
* `Microsoft.Agents.AI`
* `Microsoft.Extensions.AI`
* `Microsoft.Extensions.Options`
* `Microsoft.Extensions.Configuration.Abstractions`
* `Microsoft.Extensions.DependencyInjection.Abstractions`
* `Microsoft.Extensions.Logging.Abstractions`

---

## Canonical Dependency Injection Template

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

        // 2. Determine simulation mode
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

        // 7. Register Orchestration Coordinator & Evaluation Service
        services.AddScoped<AgentCoordinator>();
        services.AddScoped<IAgentEvaluationService, AgentEvaluationService>();

        return services;
    }
}
```

---

## References

- [Dependency Injection Template](references/dependency-injection-template.md)
- [Agent Architecture & IBaseAgent](references/agent-architecture.md)
- [Tools & Function Calling](references/tools-and-functions.md)
- [Coordinator, Evaluations, Memory & Telemetry](references/coordinator-and-evaluations.md)
- [NuGet & Project Setup](references/nuget-and-project-setup.md)
