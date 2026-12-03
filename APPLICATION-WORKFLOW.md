# 🚀 The 4-Phase Application Building Workflow

A complete, end-to-end engineering playbook for designing, scaffolding, extending, and reviewing enterprise-grade applications using AI Agent Skills (**Google Antigravity**, **Claude Code**, **Cursor**, **GitHub Copilot**, **Windsurf**, **Cline**, and more).

---

## 🧭 Overview & Lifecycle

```mermaid
flowchart TD
    Phase1["<b>Phase 1: Pre-Coding & System Design</b><br/>Skill: <code>architect</code><br/><i>Domain modeling, ubiquitous language, trade-offs, blueprint</i>"]
    Phase2["<b>Phase 2: Foundation & Solution Scaffolding</b><br/>Skill: <code>aspnet-core-scaffolding</code><br/><i>Clean Architecture, CQRS, Dispatcher, EF Core, Dapper</i>"]
    Phase3["<b>Phase 3: Incremental Feature Delivery</b><br/>Skill: <code>add-feature</code><br/><i>Interactive table & requirement discovery, vertical slices</i>"]
    Phase4["<b>Phase 4: Code Review, Analysis & Maintenance</b><br/>Skill: <code>explain-this</code><br/><i>7-layer deep-dive analysis, execution flows, debugging</i>"]

    Phase1 --> Phase2
    Phase2 --> Phase3
    Phase3 --> Phase4
    Phase4 -. "Iterative Feature Loop" .-> Phase3
```

---

## 🏛️ Phase 1 — Pre-Coding & System Design

### 🎯 Skill: [`architect`](./architect/SKILL.md)

### When to Use:
- Before writing any code for a new system or non-trivial capability.
- When domain boundaries, data models, or state transitions are ambiguous.
- When evaluating architectural trade-offs (e.g., synchronous vs. asynchronous, soft delete vs. state machine).

### What the Agent Does:
1. **Inspects Workspace Context**: Reviews existing documentation, schemas, and standards before asking questions.
2. **Aligns on Ubiquitous Language**: Identifies and defines 2–4 domain terms to ensure a shared mental model.
3. **Surfaces High-Impact Decisions**: Presents decisions with **opinionated recommendations and pros/cons** rather than open-ended questions.
4. **Delivers the Implementation Blueprint**: Produces an agreed blueprint with domain invariants and an ordered sequence of work.

### Example Prompts:
```text
"Act as an architect. I want to build a vehicle rental platform. Help me think through domain aggregates, invariants, and architectural trade-offs before we code."
```
```text
"Use the architect skill to help me plan a multi-tenant payment reconciliation engine."
```

---

## 🏗️ Phase 2 — Foundation & Solution Scaffolding

### 🎯 Skills:
- **Modular Monolith / Backend Service**: [`aspnet-core-scaffolding`](./aspnet-core-scaffolding/SKILL.md)
- **Distributed Microservices**: [`scaffold-aspnet-microservices`](./scaffold-aspnet-microservices/SKILL.md)
- **Next.js Web Application**: [`scaffold-next-app`](./scaffold-next-app/SKILL.md)
- **React Native Expo Mobile Client**: [`scaffold-react-native-expo`](./scaffold-react-native-expo/SKILL.md)

### When to Use:
- When creating a brand-new repository or establishing the foundational architectural skeleton.
- When choosing between a modular Clean Architecture backend, a distributed Microservices system with YARP Gateway & Docker, a Next.js App Router web application, or a React Native Expo mobile application.
- When configuring solution-wide conventions, dependencies, and Central Package Management.

### What the Agent Does:
1. **Creates Architecture Layout**:
   * **Single Service / Modular Monolith (`aspnet-core-scaffolding`)**:
     - `Domain`: Aggregate roots, Result pattern primitives (`Result`, `Result<TValue>`, `Error`), repository contracts.
     - `Application`: In-process `IDispatcher` (no MediatR), CQRS abstractions (`ICommand`, `IQuery`), and FluentValidation.
     - `Infrastructure`: Dual-persistence (`DbContext` writes, Dapper reads), DB connection factory, DI registrations.
     - `Api`: Minimal API setup, routing, OpenAPI/Swagger, and RFC 7807 `ProblemDetails` error mapping.
   * **Distributed Microservices (`scaffold-aspnet-microservices`)**:
     - `Shared/SharedKernel`: Centralized CQRS, `IDispatcher`, `Result` pattern, domain base classes, and cross-cutting behaviors.
     - `Gateways/ApiGateway`: YARP reverse proxy, route clustering, rate limiting, and Swagger aggregation.
     - `Services/{ServiceName}`: Autonomous Clean Architecture per bounded context (`Domain`, `Application`, `Infrastructure`, `Api`) with database-per-service isolation.
     - `docker/`: Multi-stage `Dockerfile` per service/gateway and root `docker-compose.yml` with PostgreSQL, Redis, RabbitMQ (MassTransit), and health checks.
   * **Next.js Web Application (`scaffold-next-app`)**:
     - `src/app/`: Thin App Router route delegates (`(marketing)`, `(auth)`, `(dashboard)`), `loading.tsx`, `error.tsx`, `global-error.tsx`, `not-found.tsx`, SEO metadata, `robots.ts`, `sitemap.ts`, and `/api/health`.
     - `src/features/` & `src/server/`: Feature-driven vertical slices (Zod schemas, `'use server'` actions returning `ActionResult<T>`, UI components) backed by a `server-only` Data Access Layer (DAL) with explicit Next.js 16 caching (`'use cache'`, `cacheLife`, `cacheTag`, `updateTag`).
     - `src/proxy.ts` & `src/env.ts`: Next.js 16 Node.js network boundary (`proxy.ts`) and fail-fast Zod environment validation (`@t3-oss/env-nextjs`).
     - `src/components/` & `tests/`: Tailwind CSS v4 OKLCH semantic tokens, accessible UI primitives, zero-FOUC System/Light/Dark `ThemeToggle`, Biome/ESLint, Vitest, and Playwright E2E tests.
   * **React Native Expo Mobile Client (`scaffold-react-native-expo`)**:
     - `src/app/`: Expo Router file-based navigation (`(auth)`, `(tabs)` with custom tab bar, dynamic routes, modals) with root styling engine provider wrapping.
     - `src/features/`: Feature-driven business domain modules with screens, components, hooks, and default `settings/screens/SettingsScreen.tsx` for System, Light, and Dark theme switching.
     - `src/services/` & `src/hooks/`: Centralized API client with JWT interceptors, SignalR hubs, `useThemeStore` (auto-detecting OS appearance + SecureStore persistence), Zustand auth store, and TanStack Query caching.
     - `src/constants/`, `src/styles/`, `src/types/`, `src/utils/`: Multi-mode styling configuration (Shopify Restyle, React Native Default StyleSheet, NativeWind, or Unistyles), design tokens, typography, stylesheets, interfaces, and utilities.
2. **Configures Project Dependencies & Tooling**: Creates package configs, tsconfig path mappings, and build files.
3. **Validates & Builds**: Ensures the solution compiles with zero warnings and passes initial architecture tests.

### Example Prompts:
```text
"Scaffold a new ASP.NET Core solution called VehicleRental using the standards in aspnet-core-scaffolding."
```
```text
"Use scaffold-aspnet-microservices to scaffold a new microservices solution called SupportlyAI with Tickets, Customers, and Knowledge services, YARP API Gateway, SharedKernel, and Docker Compose."
```
```text
"Scaffold a new Next.js 16 web application using scaffold-next-app with pnpm, Biome, Tailwind CSS v4, System/Light/Dark mode, proxy.ts, DAL, and Vitest + Playwright."
```
```text
"Scaffold a new React Native Expo mobile app using scaffold-react-native-expo with Expo Router, interactive styling mode selection, System/Light/Dark mode switcher, and Zustand stores."
```

---

## ⚡ Phase 3 — Incremental Feature & AI Subsystem Delivery

### 🎯 Skills:
- **Vertical Slice Feature Delivery**: [`add-feature`](./add-feature/SKILL.md)
- **Microsoft Agent Framework (MAF) Subsystem**: [`add-microsoft-agent-framework`](./add-microsoft-agent-framework/SKILL.md)

### When to Use:
- When adding a new use case, command, query, database table, or aggregate module to an existing solution ([`add-feature`](./add-feature/SKILL.md)).
- When adding an autonomous AI agent project (`{SolutionName}.AI`) with Azure OpenAI, `IChatClient`, specialized agents, tool function calling, coordinator orchestration, simulation mode, and telemetry ([`add-microsoft-agent-framework`](./add-microsoft-agent-framework/SKILL.md)).

### What the Agent Does:
1. **Vertical Slice Delivery (`add-feature`)**:
   - **Domain**: Entity with invariant factory method, static domain errors, and repository interfaces.
   - **Application**: Feature folder (`Features/{Module}/{Commands|Queries}/{UseCase}`), Command/Query record, FluentValidation validator, and handler.
   - **Infrastructure**: EF Core `IEntityTypeConfiguration<T>` mapping, EF write repository, and Dapper read repository with parameterized SQL.
   - **API**: Minimal API endpoint with `TypedResults` and Result-to-ProblemDetails error mapping.
2. **AI Agent Project Delivery (`add-microsoft-agent-framework`)**:
   - **AI Project Layout**: Creates `{SolutionName}.AI` with `Agents/`, `Coordinator/`, `Evaluations/`, `Memory/`, `Telemetry/`, `Tools/`, and `Common/`.
   - **Simulation Mode**: Fallback execution path for offline unit testing without Azure OpenAI costs.
   - **Specialized Agents**: Structured autonomous agents inheriting from `BaseAgent`, combining instructions, tools, and telemetry.
   - **Tools & Function Calling**: Strongly-typed C# domain functions exposed via `AIFunctionFactory`.
   - **Coordinator & Evaluator**: Supervisor routing and programmatic response evaluation.
   - **DI Registration**: Complete service collection extension wiring clients, tools, agents, and coordinators.

### Example Prompts:
```text
"Add a feature to handle customer vehicle bookings. Ask me for the database table name, schema, and validation rules."
```
```text
"Use add-microsoft-agent-framework to add an AI agent project named SupportlyAI.AI with specialized Triage, Knowledge, and Billing agents, domain tools, and simulation mode."
```

---

## 🔬 Phase 4 — Code Review, Analysis & Maintenance

### 🎯 Skill: [`explain-this`](./explain-this/SKILL.md)

### When to Use:
- When reviewing pull requests, onboarding team members, or inspecting complex pipelines.
- When troubleshooting unexpected behavior, performance bottlenecks, or concurrency issues.

### What the Agent Does:
Delivers a structured, 7-layer deep-dive analysis:
1. **Executive Summary**: 1–2 plain English sentences on intent and purpose.
2. **Signature & Contract**: Inputs, outputs (`Result<T>`), and side effects.
3. **Step-by-Step Execution Walkthrough**: Chronological execution breakdown.
4. **Design Patterns & Idioms**: Result Pattern, CQRS/Dispatcher, DDD encapsulation, Unit of Work.
5. **Error Handling & Edge Cases**: Validation errors, domain errors, cancellation tokens, constraint violations.
6. **Performance & Concurrency**: Async I/O, Dapper parameterization, allocations, and database access.
7. **Practical Usage Example**: Clean caller snippet illustrating real-world invocation.

### Example Prompts:
```text
"Explain how this CreateRentalCommandHandler coordinates the domain aggregate, repository, and UnitOfWork."
```
```text
"Walk me through the Dispatcher routing pipeline and explain how handlers are dynamically resolved."
```

---

## 📊 Summary Reference Matrix

| Phase | Goal | Primary Skill | Core Artifacts Produced |
| :--- | :--- | :--- | :--- |
| **1. Design** | Align on vocabulary & resolve trade-offs | [`architect`](./architect/SKILL.md) | Architecture Blueprint & Decision Log |
| **2. Scaffold (Backend Service)** | Build Clean Architecture foundation | [`aspnet-core-scaffolding`](./aspnet-core-scaffolding/SKILL.md) | Solution, Projects, Directory.Packages.props, Dispatcher, DbContext |
| **2. Scaffold (Microservices)** | Build Distributed Microservices system | [`scaffold-aspnet-microservices`](./scaffold-aspnet-microservices/SKILL.md) | SharedKernel, YARP ApiGateway, Microservices, Docker Compose |
| **2. Scaffold (Web App)** | Build Next.js 16 App Router web app | [`scaffold-next-app`](./scaffold-next-app/SKILL.md) | `src/` (app, features, server/dal, components, proxy.ts, env.ts), Tailwind v4, Vitest & Playwright |
| **2. Scaffold (Mobile App)** | Build React Native Expo Mobile client | [`scaffold-react-native-expo`](./scaffold-react-native-expo/SKILL.md) | `src/` (app, features, components, services, hooks, constants) |
| **3. Build (Features)** | Add vertical slice features incrementally | [`add-feature`](./add-feature/SKILL.md) | Entity, Command/Query, Validator, EF & Dapper Repos, Minimal API |
| **3. Build (AI Subsystem)** | Add Microsoft Agent Framework (MAF) | [`add-microsoft-agent-framework`](./add-microsoft-agent-framework/SKILL.md) | `{Name}.AI`, IChatClient, Autonomous Agents, Tools, Coordinator, Simulation |
| **4. Review** | Understand, debug, and optimize code | [`explain-this`](./explain-this/SKILL.md) | 7-Section Technical Analysis Breakdown |
