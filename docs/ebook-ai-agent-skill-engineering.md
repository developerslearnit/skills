# The AI Agent Skill Engineering Handbook
## Building Production-Grade Agent Skills from Scratch

**Author:** Adesina Mark Omoniyi  
**Edition:** First Edition (2026)  
**Target Assistants:** Google Antigravity, Claude Code, Cursor AI, GitHub Copilot, Windsurf Cascade, Cline / Roo Code  

---

## 📖 Executive Summary & Table of Contents

Welcome to **The AI Agent Skill Engineering Handbook**.

As artificial intelligence shifts from simple single-turn conversational chatbots to **autonomous, multi-step agentic coding partners**, prompt engineering is no longer sufficient. Developers and software architects require a structured, modular, and deterministic way to impart domain expertise, organizational architectural patterns, and execution workflows to AI agents.

This handbook teaches you how to engineer, test, package, and distribute **AI Agent Skills** from scratch.

```text
TABLE OF CONTENTS
├── Chapter 1: The AI Agent Skill Paradigm
│   ├── 1.1 The Shift from Prompts to Skills
│   ├── 1.2 Skills vs. Rules vs. Prompts vs. MCP Tools
│   ├── 1.3 How Agent Runtimes Discover and Execute Skills
│   └── 1.4 The Cognitive Lifecycle of an Active Skill
├── Chapter 2: Anatomy of a Production-Grade Skill
│   ├── 2.1 The Standardized Directory Layout
│   ├── 2.2 YAML Frontmatter Engineering
│   ├── 2.3 Semantic Triggering via the Description Field
│   ├── 2.4 Defining Non-Negotiable Guardrails
│   └── 2.5 Scaffolding Execution Workflows
├── Chapter 3: Progressive Disclosure & Reference Architecture
│   ├── 3.1 The Failure Mode of Monolithic Prompts
│   ├── 3.2 Designing Modular Reference Documents (references/*.md)
│   ├── 3.3 Dynamic Deep-Diving: Layered Knowledge Injection
│   └── 3.4 Organizing Large Architectural Paradigms
├── Chapter 4: Core Skill Behavioral Archetypes
│   ├── 4.1 Archetype 1: Enterprise System Scaffolder
│   ├── 4.2 Archetype 2: Interactive Feature Builder & Clarifier
│   ├── 4.3 Archetype 3: Multi-Agent Subsystem Integrator
│   ├── 4.4 Archetype 4: Senior Architectural Partner
│   └── 4.5 Archetype 5: Multi-Layer Code Dissector & Reviewer
├── Chapter 5: Step-by-Step Tutorial: Building a Skill from Scratch
│   ├── 5.1 Step 1: Pinpointing Domain & Cognitive Friction
│   ├── 5.2 Step 2: Defining Invariants & Ubiquitous Vocabulary
│   ├── 5.3 Step 3: Establishing Strict Guardrails & Non-Negotiables
│   ├── 5.4 Step 4: Structuring the Agent Workflow
│   ├── 5.5 Step 5: Authoring Modular References
│   └── 5.6 Step 6: Manifest & Discovery Configuration
├── Chapter 6: Cross-Platform Compatibility & Distribution
│   ├── 6.1 Distribution via Skills CLI (npx skills add)
│   ├── 6.2 Google Antigravity & Gemini Code Assist
│   ├── 6.3 Claude Code & Claude Desktop (CLAUDE.md)
│   ├── 6.4 Cursor AI (.cursor/rules)
│   └── 6.5 Windsurf, GitHub Copilot, and Cline
├── Chapter 7: Real-World Case Studies
│   ├── 7.1 Case Study 1: Clean Architecture CQRS & In-Process Dispatcher
│   ├── 7.2 Case Study 2: Microsoft Agent Framework (MAF) Subsystem
│   └── 7.3 Case Study 3: React Native Expo + Shopify Restyle Multi-Theme
└── Chapter 8: The Skill Quality Checklist & Anti-Patterns
    ├── 8.1 The 10-Point Pre-Flight Verification Checklist
    └── 8.2 Fatal Skill Anti-Patterns to Avoid
```

# Chapter 1: The AI Agent Skill Paradigm

## 1.1 The Shift from Prompts to Skills

In the early days of generative AI, software developers interacted with large language models through monolithic "system prompts" or repetitive prompt chains pasted into chat windows. While effective for localized code generation (e.g., "write a regex for emails"), this approach breaks down when applied to enterprise software development.

Modern agentic coding assistants (such as **Google Antigravity**, **Claude Code**, **Cursor**, and **Windsurf**) have native file system access, terminal execution capabilities, subagent spawning mechanisms, and continuous tool calling loops.

When guiding an autonomous agent through scaffolding a microservice, configuring CQRS dispatchers, or implementing multi-theme mobile styling, relying on general model knowledge leads to:
1. **Architectural Drift:** The model picks random popular libraries rather than your company's established standards (e.g., using MediatR instead of custom `IDispatcher`, or Tailwind instead of `@shopify/restyle`).
2. **Context Window Saturation:** Stuffing hundreds of pages of documentation into every single turn exhausts tokens, degrades attention, and inflates API costs.
3. **Hallucinated Conventions:** Without strict guardrails, models take shortcuts—skipping error handling, omitting boundary interfaces, or mixing UI state with server cache.

**Skills solve this problem.** An AI Skill is an on-demand, structured knowledge bundle that an agent autonomously discovers, activates, reads, and enforces only when the user's intent or task requires it.

## 1.2 Skills vs. Rules vs. Prompts vs. MCP Tools

To build effective skills, you must understand where skills fit within the modern agent customization ecosystem:

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│                          THE AGENT EXTENSION SPECTRUM                       │
├───────────────────┬───────────────────┬───────────────────┬─────────────────┤
│    SYSTEM PROMPT  │   GLOBAL RULES    │   AGENT SKILLS    │    MCP TOOLS    │
│   (Always On)     │   (Always On)     │   (On-Demand)     │  (Executable)   │
├───────────────────┼───────────────────┼───────────────────┼─────────────────┤
│ Sets baseline LLM │ Ambient stylistic │ Deep, procedural, │ Exposes raw APIs│
│ personality and   │ constraints (e.g.,│ domain-specific   │ and external    │
│ core capabilities.│ "use TypeScript", │ workflows loaded  │ capabilities via│
│ Static context.   │ "keep files small"│ only when needed. │ JSON-RPC.       │
└───────────────────┴───────────────────┴───────────────────┴─────────────────┘
```

- **System Prompts**: Ambient instructions baked into the agent runtime.
- **Rules (`GEMINI.md`, `CLAUDE.md`, `.cursorrules`)**: Ambient behavioral constraints loaded on every turn. They should be brief and universal (e.g., coding style, language preferences).
- **Skills (`SKILL.md` + `references/`)**: Deep, procedural domain packages that are indexed by name/description and loaded *on-demand*. They tell the agent **how** to execute complex multi-step workflows.
- **MCP Servers (Model Context Protocol)**: Executable tools (database queries, GitHub API calls, browser control) that give agents hands and eyes. Skills orchestrate how the agent uses these tools.

## 1.3 How Agent Runtimes Discover and Execute Skills

Agent runtimes follow a deterministic 4-stage lifecycle to interact with skills:

```text
┌───────────────────────────┐     ┌───────────────────────────┐
│ 1. Discovery & Indexing   │ ──► │ 2. Intent Matching        │
│ Scans frontmatter & tags  │     │ Matches user prompt query │
└───────────────────────────┘     └───────────────────────────┘
              │                                 │
              ▼                                 ▼
┌───────────────────────────┐     ┌───────────────────────────┐
│ 3. On-Demand Ingestion    │ ──► │ 4. Guarded Execution      │
│ Agent reads SKILL.md docs │     │ Enforces rules & workflow │
└───────────────────────────┘     └───────────────────────────┘
```

1. **Discovery & Indexing**: At startup, the agent reads only the metadata (name, description, tags) of all installed skills from workspace roots (`.agents/skills/`) or global roots (`~/.gemini/config/skills/`). This uses minimal context tokens.
2. **Intent Matching**: When a user enters a prompt (e.g., *"Scaffold a new mobile app"*), the agent matches the semantic intent against the indexed descriptions.
3. **On-Demand Ingestion**: The agent invokes its file viewing tool to read `SKILL.md`. If the task involves a sub-domain, it navigates into targeted files in `references/`.
4. **Guarded Execution**: The agent executes the user's request while strictly adhering to the skill's non-negotiable constraints and step-by-step workflow.

## 1.4 The Cognitive Lifecycle of a Skill

When an AI agent reads your skill, it treats the instructions not as advice, but as an **operational protocol**. A well-engineered skill shapes the agent's internal chain-of-thought:

```text
User Input: "Add a Checkout feature to our API"
   │
   ▼
[Trigger Match] ──► Skill Activated: `add-feature`
   │
   ▼
[Phase 1: Pre-Flight Check] ──► Check active DbContext, Dispatcher, and Dapper repos
   │
   ▼
[Phase 2: Clarification Loop] ──► Ask targeted questions: Table name? Columns? Invariants?
   │
   ▼
[Phase 3: Slice Generation] ──► Domain -> Application (CQRS) -> Infrastructure -> Minimal API
   │
   ▼
[Phase 4: Verification] ──► Compile with zero warnings; Validate problem details error contract
```

# Chapter 2: Anatomy of a Production-Grade Skill

## 2.1 The Standardized Directory Layout

A production-grade skill is organized into a modular folder structure:

```text
skill-name/
├── SKILL.md                  # Main entrypoint: metadata, rules, and core workflow
├── manifest.json             # Discovery metadata for CLI package managers
├── references/               # Deep-dive architectural references (loaded on demand)
│   ├── domain-patterns.md
│   ├── persistence-guide.md
│   └── api-conventions.md
├── scripts/                  # (Optional) Deterministic validation or automation scripts
└── examples/                 # (Optional) Golden reference implementations
```

## 2.2 YAML Frontmatter Engineering

The top of every `SKILL.md` must contain strict YAML frontmatter. This frontmatter is the only portion loaded into the agent's context index at startup:

```yaml
---
name: scaffold-aspnet-microservices
description: Scaffolds enterprise-grade ASP.NET Core Microservices architectures with Clean Architecture per service, a SharedKernel containing CQRS and IDispatcher, YARP API Gateway, and full Docker containerization. Use when creating a distributed microservices system, scaffolding multiple autonomous services, configuring YARP reverse proxy, or setting up Docker Compose.
metadata:
  author: Adesina Mark Omoniyi
  version: "1.0.0"
  stack: "ASP.NET Core 9, C#, YARP, Docker, PostgreSQL, Redis, RabbitMQ, Clean Architecture"
  tags:
    - dotnet
    - microservices
    - yarp
    - docker
    - sharedkernel
    - cqrs
---
```

### Frontmatter Fields:
- **`name`**: Lowercase, kebab-cased identifier matching the folder name.
- **`description`**: The single most critical string in the skill. It dictates when the agent decides to trigger this skill.
- **`metadata.author`**: The creator/maintainer.
- **`metadata.version`**: Semantic version.
- **`metadata.stack`**: Explicit technology stack keywords.
- **`tags`**: List of search keywords used by package managers and agent indexers.

## 2.3 Semantic Triggering via the Description Field

The agent uses semantic vector search and keyword matching on the `description` field. If your description is too narrow, the skill will never fire. If it is too broad, it will trigger erroneously on unrelated prompts.

### ❌ Bad Description (Too Vague):
```yaml
description: Helps you write C# backend code.
```
*Why it fails:* Triggers on every single C# question, polluting context when only simple syntax help is needed.

### ❌ Bad Description (Too Narrow):
```yaml
description: Scaffolds YarpGateway.cs in .NET 9.
```
*Why it fails:* Fails to trigger when the user asks: *"Help me set up a microservices architecture with a reverse proxy."*

### ✅ Golden Description (Action-Oriented & Comprehensive):
```yaml
description: Scaffolds enterprise-grade ASP.NET Core Microservices architectures with Clean Architecture per service, a SharedKernel containing CQRS and IDispatcher, YARP API Gateway, and full Docker containerization. Use when creating a distributed microservices system, scaffolding multiple autonomous services, configuring YARP reverse proxy, or setting up Docker Compose.
```

## 2.4 Defining Non-Negotiable Guardrails

Agents excel at following rules when they are stated as **explicit negatives (NEVER)** and **unconditional imperatives (MUST / ALWAYS)**.

Group these at the beginning of `SKILL.md` under a prominent heading:

```markdown
## Non-Negotiable Rules

1. **No External Mediator Libraries**:
   - NEVER install or import `MediatR`.
   - ALWAYS use the in-process `IDispatcher` provided in `SharedKernel.Application.Dispatchers`.
2. **Persistence Separation**:
   - EF Core `DbContext` is strictly write-only for aggregate roots and domain invariants.
   - Dapper `ISqlConnectionFactory` is strictly read-only for fast query projections.
3. **Safe Area Context in Mobile**:
   - ALWAYS import `SafeAreaView`, `SafeAreaProvider`, or `useSafeAreaInsets` from `react-native-safe-area-context`.
   - NEVER import `SafeAreaView` from `react-native` directly (legacy/iOS-only).
4. **Zero-Warning Compilation**:
   - Every generated C# project MUST enable `<Nullable>enable</Nullable>` and `<TreatWarningsAsErrors>true</TreatWarningsAsErrors>`.
```

## 2.5 Scaffolding Execution Workflows

Always provide the agent with a numbered, sequential execution workflow. This acts as the agent's internal checklist during execution:

```markdown
## Scaffolding Execution Workflow for AI Agents

When instructed to scaffold a new service, execute these steps in order:

1. **Discovery & Verification**: Inspect the root `.sln` and verify existing project naming conventions.
2. **Project Generation**: Run `dotnet new classlib` for Domain, Application, and Infrastructure layers.
3. **SharedKernel Linkage**: Add project reference to `SharedKernel.csproj`.
4. **CQRS Slice Creation**: Create `Features/{FeatureName}/Commands` and `Features/{FeatureName}/Queries`.
5. **Validation Registration**: Register `FluentValidation` validators automatically in DI.
6. **API Endpoint Wiring**: Expose Minimal API endpoint routes in `Endpoints/{FeatureName}Endpoints.cs`.
7. **Verification**: Run `dotnet build` to guarantee zero compilation errors.
```

# Chapter 3: Progressive Disclosure & Reference Architecture

## 3.1 The Failure Mode of Monolithic Prompts

A common anti-pattern is creating a massive 3,000-line `SKILL.md` file containing every code template, Docker configuration, database schema, and UI component.

This causes two severe failure modes:
1. **Instruction Cannibalization**: The agent loses track of early rules when overwhelmed by thousands of lines of reference code in the same prompt.
2. **Token Waste**: If a user only asks to add a single CQRS Query, reading 2,000 lines of unrelated Docker Compose templates wastes context and time.

## 3.2 Designing Modular Reference Documents (`references/*.md`)

The solution is **Progressive Disclosure**. Keep `SKILL.md` concise (100–200 lines) containing the rules, directory tree, workflow, and a list of links to targeted files inside `references/`:

```text
references/
├── expo-router-and-navigation.md   # Route layout tree & _layout.tsx patterns
├── components-and-styling.md       # Restyle theme tokens & Box/Text primitives
├── state-services-and-networking.md# Zustand stores, SignalR hubs & API client
├── feature-modules.md              # Domain screens & default Settings theme switcher
└── project-scaffolding.md          # package.json, app.json & tsconfig aliases
```

In your `SKILL.md`, link to these files using markdown links:

```markdown
## References

- [Expo Router & Navigation Layouts](references/expo-router-and-navigation.md)
- [Components, Shopify Restyle & Primitives](references/components-and-styling.md)
- [State, Theme Store & Networking](references/state-services-and-networking.md)
- [Feature Modules & Settings Theme Switcher](references/feature-modules.md)
- [Project Scaffolding & Dependencies](references/project-scaffolding.md)
```

When an agent needs to implement styling, it autonomously reads `components-and-styling.md` without loading networking or routing code.

# Chapter 4: Core Skill Behavioral Archetypes

In professional software development, skills fall into **5 core behavioral archetypes**:

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│                          5 SKILL BEHAVIORAL ARCHETYPES                      │
├───────────────────┬───────────────────┬───────────────────┬─────────────────┤
│ 1. SCAFFOLDER     │ 2. FEATURE SLICE  │ 3. AI SUBSYSTEM   │ 4. ARCHITECT    │
│ (Solution Root)   │ (Vertical Slices) │ (MAF / Agents)    │ (System Design) │
├───────────────────┼───────────────────┼───────────────────┼─────────────────┤
│ Creates projects, │ Interactively adds│ Injects AI agent  │ Clarifies terms,│
│ configs, Docker,  │ commands, queries,│ frameworks, tools,│ surfaces trade- │
│ and architectures.│ tables, and APIs. │ memory, and eval. │ offs, blueprints│
└───────────────────┴───────────────────┴───────────────────┴─────────────────┘
```

## 4.1 Archetype 1: Enterprise System Scaffolder
*Examples: `aspnet-core-scaffolding`, `scaffold-aspnet-microservices`, `scaffold-react-native-expo`*
- **Role:** Generates complete solutions, project templates, dependency injection wiring, Docker containers, and CI configurations.
- **Key Technique:** Uses ASCII directory trees and standard CLI commands (`dotnet new`, `npx create-expo-app`) with non-interactive flags.

## 4.2 Archetype 2: Interactive Feature Builder & Clarifier
*Example: `add-feature`*
- **Role:** Adds vertical slice features to existing solutions.
- **Key Technique:** Explicitly instructs the agent to **pause and ask targeted clarifying questions** if database schemas or business invariants are not specified, rather than guessing.

```markdown
### Interactive Discovery Protocol
Before generating code, verify:
1. What is the SQL database table name?
2. What are the column names, datatypes, and nullability constraints?
3. What are the domain invariants (e.g. "Price cannot be negative")?
```

## 4.3 Archetype 3: Multi-Agent Subsystem Integrator
*Example: `add-microsoft-agent-framework`*
- **Role:** Configures autonomous AI agent projects (MAF, Azure OpenAI, Semantic Kernel, LangChain).
- **Key Technique:** Includes simulation modes for offline local testing without requiring active cloud API keys.

## 4.4 Archetype 4: Senior Architectural Partner
*Example: `architect`*
- **Role:** Acts as a senior principal engineer thinking partner before code is written.
- **Key Technique:** Aligns on ubiquitous domain vocabulary, presents architectural decisions with opinionated recommendations (pros/cons), and delivers an implementation blueprint.

## 4.5 Archetype 5: Multi-Layer Code Dissector & Reviewer
*Example: `explain-this`*
- **Role:** Explains complex files, methods, or bugs.
- **Key Technique:** Structures explanations into 7 distinct layers (Executive Summary, Intent, Step-by-Step Flow, Design Patterns, Dependencies, Error Handling, and Edge Cases).

# Chapter 5: Step-by-Step Tutorial: Building a Skill from Scratch

Let's walk through creating a brand-new skill from scratch: **`scaffold-react-native-expo`**.

## Step 1: Pinpointing the Domain & Cognitive Friction

Identify why an agent needs this skill:
- React Native Expo apps often suffer from messy folder structures, mixed styling libraries (Tailwind vs StyleSheet), inconsistent state management, and broken safe area insets on modern phones.
- **Goal:** Enforce a clean 9-folder `src/` layout, `@shopify/restyle` design tokens, `System/Light/Dark` mode switching, and `react-native-safe-area-context`.

## Step 2: Defining the Ubiquitous Mental Model

Define the mandatory 9-folder architecture in `SKILL.md`:

```text
src/
├── app/                  # Expo Router navigation routes & layouts
├── features/             # Business domain modules (screens & sub-components)
├── components/           # Shared, reusable UI components & modals
├── services/             # API clients, SignalR hub & endpoint services
├── hooks/                # Zustand stores & lifecycle hooks
├── constants/            # Theme tokens, font definitions, metrics & assets
├── styles/               # Screen-level stylesheets
├── types/                # TypeScript interfaces & API DTOs
└── utils/                # Crypto helpers, Base64 & utility functions
```

## Step 3: Establishing Strict Guardrails

```markdown
## Non-Negotiable Rules

1. **All UI Styling via @shopify/restyle**:
   - Define `lightTheme` and `darkTheme` in `src/constants/theme.ts`.
   - Export typed Restyle primitives: `Box`, `Text`, `SafeAreaBox`, `useTheme()`.
2. **Safe Area Handling**:
   - ALWAYS use `react-native-safe-area-context` (`SafeAreaProvider`, `SafeAreaView`, `SafeAreaBox`, `useSafeAreaInsets`).
   - NEVER import `SafeAreaView` from `react-native` directly.
3. **Multi-Theme Support**:
   - Support `system`, `light`, and `dark` modes in `useThemeStore.ts`.
   - Automatically listen for OS changes via `Appearance.addChangeListener`.
   - Persist theme preferences in `expo-secure-store`.
```

## Step 4: Structuring the Agent Workflow

```markdown
## Scaffolding Execution Workflow for AI Agents

1. **Verify Configs**: Ensure `app.json` has `plugins: ["expo-router", "expo-secure-store"]`.
2. **Create 9 Core Directories**: Bootstrap `src/app`, `src/features`, etc.
3. **Theme & Primitives**: Implement `src/constants/theme.ts` with `createTheme` and `createBox`.
4. **State Stores**: Create `src/hooks/useThemeStore.ts` and `src/hooks/useAuthStore.ts`.
5. **Root Provider Stack**: Wrap `src/app/_layout.tsx` in `SafeAreaProvider`, `ThemeProvider`, `QueryClientProvider`.
6. **Default Settings Screen**: Build `src/features/settings/screens/SettingsScreen.tsx` for live theme toggling.
7. **Verify**: Run `npx expo start` to ensure zero compilation errors.
```

## Step 5: Authoring Modular References

Create deep-dive files in `references/`:
- `references/components-and-styling.md`: Complete theme definition and typed primitives.
- `references/state-services-and-networking.md`: Zustand stores, Axios JWT client, SignalR hubs.
- `references/feature-modules.md`: Screen delegates and `SettingsScreen.tsx`.
- `references/project-scaffolding.md`: `package.json`, `tsconfig.json`, and bootstrap scripts.

## Step 6: Writing `manifest.json` for Discovery

```json
{
  "name": "scaffold-react-native-expo",
  "version": "1.0.0",
  "description": "Scaffolds enterprise-grade React Native Expo applications using Expo Router, Shopify Restyle styling with System/Light/Dark mode, Zustand state management, TanStack Query, SignalR services, and a dedicated settings theme switcher.",
  "author": "Adesina Mark Omoniyi",
  "entryPoint": "SKILL.md",
  "tags": [
    "react-native",
    "expo",
    "expo-router",
    "shopify-restyle",
    "restyle",
    "dark-mode",
    "theme-switcher",
    "typescript",
    "zustand",
    "tanstack-query"
  ]
}
```

# Chapter 6: Cross-Platform Compatibility & Distribution

## 6.1 Distribution via Skills CLI (`npx skills add`)

The modern standard for distributing and installing agent skills is the **Skills CLI** (`skills.sh`). By publishing your skills repository to GitHub, developers can install individual skills or full catalogs across any agent:

```bash
# Install all skills into current project
npx skills add developerslearnit/skills

# Install a specific skill
npx skills add developerslearnit/skills --skill scaffold-react-native-expo

# Install globally for all projects
npx skills add developerslearnit/skills -g
```

## 6.2 Agent-Specific Compatibility Matrix

```text
┌─────────────────────────┬──────────────────────────────────┬─────────────────────────────────┐
│ AI CODING ASSISTANT     │ LOCAL WORKSPACE LOCATION         │ GLOBAL CONFIG LOCATION          │
├─────────────────────────┼──────────────────────────────────┼─────────────────────────────────┤
│ Google Antigravity      │ .agents/skills/<skill-name>/     │ ~/.gemini/config/skills/        │
│ Claude Code (CLI)       │ .agents/skills/<skill-name>/     │ ~/.claude/skills/               │
│ Cursor AI               │ .cursor/rules/<skill-name>.mdc   │ ~/.cursor/                      │
│ GitHub Copilot          │ .github/copilot-instructions.md  │ User Settings                   │
│ Windsurf (Cascade)      │ .windsurfrules                   │ Global Cascade Config           │
│ Cline / Roo Code        │ .clinerules                      │ Global Cline Config             │
└─────────────────────────┴──────────────────────────────────┴─────────────────────────────────┘
```

# Chapter 7: Real-World Case Studies

## 7.1 Case Study 1: Clean Architecture CQRS & Dispatcher Skill
In `aspnet-core-scaffolding`, we eliminated third-party `MediatR` baggage by enforcing a zero-dependency `IDispatcher` interface in the Domain layer:

```csharp
public interface IDispatcher
{
    Task<Result<TResponse>> SendAsync<TResponse>(
        ICommand<TResponse> command,
        CancellationToken cancellationToken = default);

    Task<Result<TResponse>> QueryAsync<TResponse>(
        IQuery<TResponse> query,
        CancellationToken cancellationToken = default);
}
```
*Key Lesson:* A skill can enforce proprietary or high-performance architectural choices that models would never choose by default.

## 7.2 Case Study 2: Microsoft Agent Framework Subsystem
In `add-microsoft-agent-framework`, we created a self-contained AI agent project with a simulation mode:

```csharp
if (string.IsNullOrEmpty(apiKey))
{
    // Simulation mode for offline local development and CI testing
    services.AddKeyedSingleton<IChatClient>("simulation", (sp, key) => new SimulatedChatClient());
}
```
*Key Lesson:* Always provide local fallback and simulation mechanisms in skills that touch third-party cloud APIs.

## 7.3 Case Study 3: React Native Expo + Shopify Restyle
In `scaffold-react-native-expo`, we unified safe area handling and styling by wrapping Restyle's `createBox` with `react-native-safe-area-context`:

```typescript
import { SafeAreaView } from 'react-native-safe-area-context';
import { createBox, createText, createTheme } from '@shopify/restyle';

export const Box = createBox<Theme>();
export const Text = createText<Theme>();
export const SafeAreaBox = createBox<Theme, React.ComponentProps<typeof SafeAreaView>>(SafeAreaView);
```
*Key Lesson:* Typed primitives prevent downstream agents from inventing inconsistent styling props.

# Chapter 8: The Skill Quality Checklist & Anti-Patterns

## 8.1 The 10-Point Pre-Flight Verification Checklist

Before publishing any AI agent skill, audit it against these 10 criteria:

| # | Check | Description |
|---|---|---|
| 1 | **Valid YAML Frontmatter** | Contains `name`, `description`, `metadata`, `tags`. |
| 2 | **Trigger Precision** | Description explains both *what* the skill does and *when* to use it. |
| 3 | **Non-Negotiables Section** | Clear list of `ALWAYS` and `NEVER` constraints. |
| 4 | **Clean Directory Layout** | ASCII folder tree illustrating target project structure. |
| 5 | **Numbered Workflow** | Step-by-step instructions for the agent to execute in sequence. |
| 6 | **Progressive Disclosure** | `SKILL.md` is under 250 lines; deep references live in `references/`. |
| 7 | **Clickable File Links** | Markdown links point accurately to `references/*.md`. |
| 8 | **Zero Guesswork Guidance** | Clarification protocol for missing user requirements. |
| 9 | **Package Manifest** | `manifest.json` present for `npx skills add` compatibility. |
| 10 | **Tested on Agent** | Verified by running a sample prompt in Google Antigravity / Claude Code. |

## 8.2 Fatal Skill Anti-Patterns to Avoid

1. **The Novel Prompt Trap:** Writing rambling conversational paragraphs instead of bulleted operational constraints. Agents follow lists and imperative commands much better than prose.
2. **The Missing Invariants Trap:** Telling the agent to scaffold a database table without instructing it to ask for nullability, keys, or business invariants.
3. **The Stale Dependency Trap:** Specifying outdated package versions in `package.json` or `.csproj`. Always specify active LTS versions.
4. **The Monolithic Ingestion Trap:** Putting 5,000 lines of code in `SKILL.md` instead of modular `references/`.
5. **The Unverifiable Execution Trap:** Ending a workflow without a verification step (e.g. `dotnet build`, `npx expo start`, running unit tests).

---

## 🎓 Conclusion & Next Steps

Engineering AI Agent Skills transforms AI coding assistants from unpredictable autocomplete engines into **disciplined, senior software engineering partners**.

By mastering the Skill Paradigm—frontmatter triggers, non-negotiable guardrails, progressive reference architectures, and standardized workflows—you can codify your team's best architectural practices into reusable, autonomous intelligence.

**Happy Skill Engineering!**

---
*The AI Agent Skill Engineering Handbook © 2026 Adesina Mark Omoniyi. All rights reserved.*
