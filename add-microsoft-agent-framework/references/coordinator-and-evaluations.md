# Coordinator, Evaluations, Memory & Telemetry Reference

This reference details the supporting infrastructure services for orchestrating multiple agents, evaluating responses, managing conversation memory, and recording telemetry using `IBaseAgent`, `AgentRequest`, and `AgentResponse`.

---

## 1. Coordinator (`Coordinator/AgentCoordinator.cs`)

The Coordinator acts as a supervisor that classifies incoming user requests and delegates to the appropriate specialized `IBaseAgent`.

```csharp
namespace SolutionName.AI.Coordinator;

using Microsoft.Extensions.Logging;
using SolutionName.AI.Agents;
using SolutionName.AI.Evaluations;
using SolutionName.AI.Memory;
using SolutionName.AI.Telemetry;

public sealed class AgentCoordinator(
    IEnumerable<IBaseAgent> agents,
    IAgentMemoryService memoryService,
    IAgentEvaluationService evaluationService,
    ITelemetryService telemetryService,
    ILogger<AgentCoordinator> logger)
{
    private readonly List<IBaseAgent> _agents = agents.ToList();

    public async Task<CoordinatorResult> ProcessAsync(
        string conversationId,
        string userPrompt,
        CancellationToken cancellationToken = default)
    {
        logger.LogInformation("Coordinator processing request for conversation {ConversationId}", conversationId);

        // 1. Retrieve Conversation Context from Memory
        var history = await memoryService.GetConversationHistoryAsync(conversationId, cancellationToken);
        var enrichedPrompt = string.IsNullOrWhiteSpace(history) ? userPrompt : $"{history}\nUser: {userPrompt}";

        // 2. Select the Best Matching Specialized Agent
        var targetAgent = RouteToAgent(userPrompt);

        // 3. Execute Selected Agent with AgentRequest
        var agentRequest = new AgentRequest(enrichedPrompt, conversationId);
        var agentResponse = await targetAgent.ExecuteAsync(agentRequest, cancellationToken);

        // 4. Evaluate Response Quality & Policy Adherence
        var evaluation = await evaluationService.EvaluateResponseAsync(userPrompt, agentResponse.Content, cancellationToken);

        // 5. Store Interaction in Memory
        await memoryService.AppendMessageAsync(conversationId, "User", userPrompt, cancellationToken);
        await memoryService.AppendMessageAsync(conversationId, agentResponse.AgentName, agentResponse.Content, cancellationToken);

        return new CoordinatorResult(
            AgentResponse: agentResponse,
            Evaluation: evaluation
        );
    }

    private IBaseAgent RouteToAgent(string userPrompt)
    {
        var lower = userPrompt.ToLowerInvariant();

        if (lower.Contains("optimize") || lower.Contains("pricing") || lower.Contains("parameter"))
            return _agents.OfType<OptimizationAgent>().FirstOrDefault() ?? _agents.First();

        if (lower.Contains("content") || lower.Contains("summary") || lower.Contains("description") || lower.Contains("copy"))
            return _agents.OfType<ContentGeneratorAgent>().FirstOrDefault() ?? _agents.First();

        if (lower.Contains("analytics") || lower.Contains("metric") || lower.Contains("trend") || lower.Contains("report"))
            return _agents.OfType<AnalyticsAgent>().FirstOrDefault() ?? _agents.First();

        return _agents.OfType<SupportAssistantAgent>().FirstOrDefault() ?? _agents.First();
    }
}

public sealed record CoordinatorResult(
    AgentResponse AgentResponse,
    AgentEvaluationResult Evaluation
);
```

---

## 2. Evaluations (`Evaluations/`)

### `IAgentEvaluationService.cs` & `AgentEvaluationService.cs`

```csharp
namespace SolutionName.AI.Evaluations;

using Microsoft.Extensions.Logging;

public interface IAgentEvaluationService
{
    Task<AgentEvaluationResult> EvaluateResponseAsync(string prompt, string response, CancellationToken cancellationToken = default);
}

public sealed record AgentEvaluationResult(
    double ConfidenceScore,
    bool PassedPolicyCheck,
    bool HasHallucinationRisk,
    string Feedback
);

public sealed class AgentEvaluationService(ILogger<AgentEvaluationService> logger) : IAgentEvaluationService
{
    public async Task<AgentEvaluationResult> EvaluateResponseAsync(string prompt, string response, CancellationToken cancellationToken = default)
    {
        await Task.CompletedTask;

        bool hasHallucinationRisk = response.Contains("I am not sure") || response.Length < 10;
        bool passedPolicy = !response.Contains("confidential", StringComparison.OrdinalIgnoreCase);

        return new AgentEvaluationResult(
            ConfidenceScore: hasHallucinationRisk ? 0.65 : 0.95,
            PassedPolicyCheck: passedPolicy,
            HasHallucinationRisk: hasHallucinationRisk,
            Feedback: passedPolicy ? "Response complies with enterprise guidelines." : "Potential policy violation detected."
        );
    }
}
```

---

## 3. Memory & Telemetry Services

### `Memory/AgentMemoryService.cs`

```csharp
namespace SolutionName.AI.Memory;

using System.Collections.Concurrent;

public interface IAgentMemoryService
{
    Task<string> GetConversationHistoryAsync(string conversationId, CancellationToken cancellationToken = default);
    Task AppendMessageAsync(string conversationId, string role, string content, CancellationToken cancellationToken = default);
}

public sealed class AgentMemoryService : IAgentMemoryService
{
    private static readonly ConcurrentDictionary<string, List<string>> _store = new();

    public Task<string> GetConversationHistoryAsync(string conversationId, CancellationToken cancellationToken = default)
    {
        if (_store.TryGetValue(conversationId, out var messages))
        {
            return Task.FromResult(string.Join("\n", messages.TakeLast(10)));
        }

        return Task.FromResult(string.Empty);
    }

    public Task AppendMessageAsync(string conversationId, string role, string content, CancellationToken cancellationToken = default)
    {
        var list = _store.GetOrAdd(conversationId, _ => []);
        lock (list)
        {
            list.Add($"[{role}]: {content}");
        }
        return Task.CompletedTask;
    }
}
```

### `Telemetry/TelemetryService.cs`

```csharp
namespace SolutionName.AI.Telemetry;

using Microsoft.Extensions.Logging;

public interface ITelemetryService
{
    void TrackAgentExecution(string agentName, long elapsedMilliseconds, int totalTokens);
}

public sealed class TelemetryService(ILogger<TelemetryService> logger) : ITelemetryService
{
    public void TrackAgentExecution(string agentName, long elapsedMilliseconds, int totalTokens)
    {
        logger.LogInformation(
            "METRIC: AgentExecution [Agent={AgentName}] [DurationMs={ElapsedMs}] [Tokens={Tokens}]",
            agentName, elapsedMilliseconds, totalTokens);
    }
}
```
