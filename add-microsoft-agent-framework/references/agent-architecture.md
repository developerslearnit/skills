# Agent Architecture Reference

This reference details the core agent contract (`IBaseAgent`), request/response models (`AgentRequest`, `AgentResponse`), `BaseAgent` implementation, and specialized autonomous agents using the Microsoft Agent Framework (MAF) and `Microsoft.Extensions.AI`.

---

## 1. Core Agent Abstractions

### `IBaseAgent.cs`

```csharp
namespace SolutionName.AI.Agents;

public interface IBaseAgent
{
    Task<AgentResponse> ExecuteAsync(
        AgentRequest request,
        CancellationToken cancellationToken = default);
}
```

### `AgentRequest.cs` & `AgentResponse.cs`

```csharp
namespace SolutionName.AI.Agents;

public sealed record AgentRequest(
    string Prompt,
    string? ConversationId = null,
    string? UserId = null,
    IReadOnlyDictionary<string, object>? Context = null
);

public sealed record AgentResponse(
    string Content,
    string AgentName,
    bool IsSuccess = true,
    int TotalTokens = 0,
    long DurationMs = 0,
    IReadOnlyDictionary<string, object>? Metadata = null
)
{
    public static AgentResponse Success(
        string content,
        string agentName,
        int totalTokens = 0,
        long durationMs = 0,
        IReadOnlyDictionary<string, object>? metadata = null) =>
        new(content, agentName, true, totalTokens, durationMs, metadata);

    public static AgentResponse Failure(
        string errorMessage,
        string agentName,
        long durationMs = 0) =>
        new(errorMessage, agentName, false, 0, durationMs);
}
```

---

## 2. `BaseAgent.cs` Implementation

```csharp
namespace SolutionName.AI.Agents;

using System.Diagnostics;
using Microsoft.Extensions.AI;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using SolutionName.AI.Common;
using SolutionName.AI.Telemetry;

public abstract class BaseAgent : IBaseAgent
{
    private readonly IChatClient? _chatClient;
    private readonly ITelemetryService _telemetry;
    private readonly ILogger _logger;
    private readonly SimulationMode _simulationMode;
    private readonly List<AITool> _tools = [];

    public string Name { get; }
    public string Description { get; }
    public string Instructions { get; }
    public IReadOnlyList<AITool> Tools => _tools.AsReadOnly();

    protected BaseAgent(
        IChatClient? chatClient,
        string instructions,
        string name,
        string description,
        IEnumerable<AITool>? tools,
        ITelemetryService telemetry,
        ILogger logger,
        SimulationMode simulationMode)
    {
        _chatClient = chatClient;
        Instructions = instructions;
        Name = name;
        Description = description;
        _telemetry = telemetry;
        _logger = logger;
        _simulationMode = simulationMode;

        if (tools is not null)
        {
            _tools.AddRange(tools);
        }
    }

    public virtual async Task<AgentResponse> ExecuteAsync(
        AgentRequest request,
        CancellationToken cancellationToken = default)
    {
        var stopwatch = Stopwatch.StartNew();
        _logger.LogInformation("Agent '{AgentName}' executing request with prompt length: {Length}", Name, request.Prompt.Length);

        // Simulation / Offline Mode Fallback
        if (_simulationMode.IsEnabled || _chatClient is null)
        {
            _logger.LogWarning("Agent '{AgentName}' executing in SIMULATION mode.", Name);
            await Task.Delay(200, cancellationToken); // Simulate realistic inference latency
            stopwatch.Stop();

            var simulatedText = GenerateSimulatedResponse(request);
            _telemetry.TrackAgentExecution(Name, stopwatch.ElapsedMilliseconds, 0);

            return AgentResponse.Success(simulatedText, Name, 0, stopwatch.ElapsedMilliseconds);
        }

        try
        {
            var chatOptions = new ChatOptions
            {
                Tools = _tools,
                Temperature = 0.2f
            };

            var messages = new List<ChatMessage>
            {
                new(ChatRole.System, Instructions),
                new(ChatRole.User, request.Prompt)
            };

            var response = await _chatClient.CompleteAsync(messages, chatOptions, cancellationToken);
            stopwatch.Stop();

            int tokens = response.Usage?.TotalTokenCount ?? 0;
            _telemetry.TrackAgentExecution(Name, stopwatch.ElapsedMilliseconds, tokens);

            return AgentResponse.Success(
                content: response.Message.Text ?? string.Empty,
                agentName: Name,
                totalTokens: tokens,
                durationMs: stopwatch.ElapsedMilliseconds
            );
        }
        catch (Exception ex)
        {
            stopwatch.Stop();
            _logger.LogError(ex, "Error occurred during execution of agent '{AgentName}'", Name);
            return AgentResponse.Failure(ex.Message, Name, stopwatch.ElapsedMilliseconds);
        }
    }

    protected virtual string GenerateSimulatedResponse(AgentRequest request)
    {
        return $"[SIMULATION MODE - {Name}]: Successfully processed request '{request.Prompt}'. Domain insights and tool simulations executed.";
    }
}
```

---

## 3. Specialized Agent Examples

### `ContentGeneratorAgent.cs`

```csharp
namespace SolutionName.AI.Agents;

using Microsoft.Extensions.AI;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using SolutionName.AI.Common;
using SolutionName.AI.Telemetry;
using SolutionName.AI.Tools;

public sealed class ContentGeneratorAgent : BaseAgent
{
    public ContentGeneratorAgent(
        IChatClient? chatClient,
        CatalogTools catalogTools,
        MarketingTools marketingTools,
        ITelemetryService telemetry,
        ILogger<ContentGeneratorAgent> logger,
        IOptions<AzureOpenAISettings> options,
        SimulationMode simulationMode)
        : base(
            chatClient,
            instructions:
            """
            You are a technical copywriting and content specialist.
            Your job is to generate premium titles, summaries, documentation highlights, and meta details based on specifications.
            """,
            name: "Content Generator Agent",
            description: "Generates high-quality descriptions, documentation, and promotional copy.",
            tools: catalogTools.GetTools().Concat(marketingTools.GetTools()),
            telemetry: telemetry,
            logger: logger,
            simulationMode: simulationMode)
    {
    }
}
```

### `OptimizationAgent.cs`

```csharp
namespace SolutionName.AI.Agents;

using Microsoft.Extensions.AI;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using SolutionName.AI.Common;
using SolutionName.AI.Telemetry;
using SolutionName.AI.Tools;

public sealed class OptimizationAgent : BaseAgent
{
    public OptimizationAgent(
        IChatClient? chatClient,
        PricingTools pricingTools,
        ForecastTools forecastTools,
        CatalogTools catalogTools,
        ITelemetryService telemetry,
        ILogger<OptimizationAgent> logger,
        IOptions<AzureOpenAISettings> options,
        SimulationMode simulationMode)
        : base(
            chatClient,
            instructions:
            """
            You are an optimization analyst.
            Your goal is to evaluate operational metrics, constraints, and demand forecasts to recommend optimal parameters and values.
            """,
            name: "Optimization Agent",
            description: "Advises adjustments based on benchmark rates, margin rules, and velocity metrics.",
            tools: pricingTools.GetTools().Concat(forecastTools.GetTools()).Concat(catalogTools.GetTools()),
            telemetry: telemetry,
            logger: logger,
            simulationMode: simulationMode)
    {
    }
}
```

### `SupportAssistantAgent.cs`

```csharp
namespace SolutionName.AI.Agents;

using Microsoft.Extensions.AI;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using SolutionName.AI.Common;
using SolutionName.AI.Telemetry;
using SolutionName.AI.Tools;

public sealed class SupportAssistantAgent : BaseAgent
{
    public SupportAssistantAgent(
        IChatClient? chatClient,
        CustomerTools customerTools,
        OrderTools orderTools,
        ITelemetryService telemetry,
        ILogger<SupportAssistantAgent> logger,
        IOptions<AzureOpenAISettings> options,
        SimulationMode simulationMode)
        : base(
            chatClient,
            instructions:
            """
            You are a helpful customer support and troubleshooting specialist.
            Answer user questions accurately, retrieve relevant records, and resolve issues using provided tools.
            """,
            name: "Support Assistant Agent",
            description: "Handles user inquiries, account lookups, and troubleshooting workflows.",
            tools: customerTools.GetTools().Concat(orderTools.GetTools()),
            telemetry: telemetry,
            logger: logger,
            simulationMode: simulationMode)
    {
    }
}
```

### `AnalyticsAgent.cs`

```csharp
namespace SolutionName.AI.Agents;

using Microsoft.Extensions.AI;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using SolutionName.AI.Common;
using SolutionName.AI.Telemetry;
using SolutionName.AI.Tools;

public sealed class AnalyticsAgent : BaseAgent
{
    public AnalyticsAgent(
        IChatClient? chatClient,
        PricingTools pricingTools,
        ForecastTools forecastTools,
        OrderTools orderTools,
        ITelemetryService telemetry,
        ILogger<AnalyticsAgent> logger,
        IOptions<AzureOpenAISettings> options,
        SimulationMode simulationMode)
        : base(
            chatClient,
            instructions:
            """
            You are a domain analytics specialist.
            Analyze platform operational metrics, explain trends, diagnose anomalies, and generate actionable insights.
            """,
            name: "Analytics Agent",
            description: "Diagnoses anomalies, performance trends, and operational logs.",
            tools: pricingTools.GetTools().Concat(forecastTools.GetTools()).Concat(orderTools.GetTools()),
            telemetry: telemetry,
            logger: logger,
            simulationMode: simulationMode)
    {
    }
}
```
