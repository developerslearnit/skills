# NuGet & Project Setup Reference

This reference details the `.csproj` file configuration, `Directory.Packages.props` entries, and solution wiring required to add the Microsoft Agent Framework (MAF) project.

---

## 1. Project `.csproj` (`src/{SolutionName}.AI/{SolutionName}.AI.csproj`)

```xml
<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>

  <ItemGroup>
    <!-- Azure & Microsoft Agent Framework Core -->
    <PackageReference Include="Azure.AI.OpenAI" />
    <PackageReference Include="Microsoft.Agents.AI.OpenAI" />
    <PackageReference Include="Microsoft.Extensions.AI.OpenAI" />
    <PackageReference Include="Microsoft.Agents.AI" />
    <PackageReference Include="Microsoft.Extensions.AI" />

    <!-- Microsoft Extensions Abstractions -->
    <PackageReference Include="Microsoft.Extensions.Configuration.Abstractions" />
    <PackageReference Include="Microsoft.Extensions.DependencyInjection.Abstractions" />
    <PackageReference Include="Microsoft.Extensions.Logging.Abstractions" />
    <PackageReference Include="Microsoft.Extensions.Options" />
  </ItemGroup>

</Project>
```

---

## 2. Central Package Management (`Directory.Packages.props`)

Ensure these package versions are declared in `Directory.Packages.props`:

```xml
<Project>
  <PropertyGroup>
    <ManagePackageVersionsCentrally>true</ManagePackageVersionsCentrally>
  </PropertyGroup>
  <ItemGroup>
    <!-- Microsoft Agent Framework & AI -->
    <PackageVersion Include="Azure.AI.OpenAI" Version="2.1.0" />
    <PackageVersion Include="Microsoft.Agents.AI.OpenAI" Version="0.1.0-alpha.1" />
    <PackageVersion Include="Microsoft.Extensions.AI.OpenAI" Version="9.3.0-preview.1.25114.11" />
    <PackageVersion Include="Microsoft.Agents.AI" Version="0.1.0-alpha.1" />
    <PackageVersion Include="Microsoft.Extensions.AI" Version="9.3.0-preview.1.25114.11" />

    <!-- Microsoft Extensions -->
    <PackageVersion Include="Microsoft.Extensions.Configuration.Abstractions" Version="10.0.0" />
    <PackageVersion Include="Microsoft.Extensions.DependencyInjection.Abstractions" Version="10.0.0" />
    <PackageVersion Include="Microsoft.Extensions.Logging.Abstractions" Version="10.0.0" />
    <PackageVersion Include="Microsoft.Extensions.Options" Version="10.0.0" />
  </ItemGroup>
</Project>
```

---

## 3. Wiring into `Program.cs` / API Layer

In `src/{SolutionName}.Api/Program.cs`:

```csharp
using SolutionName.AI;

var builder = WebApplication.CreateBuilder(args);

// Register Microsoft Agent Framework & Autonomous Agents
builder.Services.AddAgentFramework(builder.Configuration);

var app = builder.Build();

// Endpoint demonstrating AI Coordinator invocation
app.MapPost("/api/v1/ai/chat", async (
    ChatRequest request,
    AgentCoordinator coordinator,
    CancellationToken ct) =>
{
    var response = await coordinator.ProcessAsync(request.ConversationId, request.Message, ct);
    return Results.Ok(response);
});

app.Run();

public record ChatRequest(string ConversationId, string Message);
```

---

## 4. `appsettings.json` Configuration

```json
{
  "AzureOpenAI": {
    "Endpoint": "https://your-openai-resource.openai.azure.com/",
    "ApiKey": "YOUR_AZURE_OPENAI_API_KEY",
    "DeploymentName": "gpt-4o",
    "EmbeddingDeploymentName": "text-embedding-3-small"
  }
}
```

> **Note**: If `ApiKey` or `Endpoint` are empty or set to placeholder strings, the system automatically runs in **Simulation Mode**, ensuring uninterrupted development and testing without incurring cloud charges.
