---
name: scaffold-next-app
description: Scaffolds production-grade Next.js App Router applications adhering to latest Next.js 16 and React 19 best practices: feature-driven modular src/ architecture, Server Components by default, explicit caching (use cache, cacheTag, updateTag), Data Access Layer (DAL) with server-only enforcement, proxy.ts network boundary, Server Actions with Zod and typed ActionResult, Tailwind CSS v4 + shadcn/ui + System/Light/Dark theming, strict TypeScript, Biome/ESLint, and Vitest + Playwright testing.
metadata:
  author: Adesina Mark Omoniyi
  version: "1.0"
  stack: "Next.js (Latest / 16+), React 19+, TypeScript (Strict), Turbopack, React Compiler, Tailwind CSS v4, shadcn/ui, next-themes, Zod, @t3-oss/env-nextjs, Biome / ESLint, Vitest, Playwright"
  tags:
    - nextjs
    - nextjs-16
    - app-router
    - react-19
    - react-compiler
    - typescript
    - tailwindcss-v4
    - shadcn-ui
    - server-components
    - server-actions
    - use-cache
    - proxy-ts
    - data-access-layer
    - zod
    - biome
    - vitest
    - playwright
    - dark-mode
    - feature-driven
    - web-architecture
---

# Next.js App Scaffolding (`scaffold-next-app`)

## Purpose

Use this skill whenever scaffolding a new production Next.js web application or extending an existing Next.js App Router codebase with new routes, features, Data Access Layer (DAL) modules, Server Actions, UI primitives, or tests.

The generated architecture reflects the highest global engineering standards for modern **Next.js 16+ & React 19+**:
- **App Router + Turbopack + React Compiler** out of the box
- **Feature-Driven Modular `src/` Architecture** with strict unidirectional dependencies
- **Server Components by Default** with leaf-level `'use client'` boundaries
- **Explicit, Opt-In Caching** (`cacheComponents: true`, `'use cache'`, `cacheLife`, `cacheTag`, `updateTag`, `revalidateTag`)
- **Defense-in-Depth Security** (`src/proxy.ts` network boundary + `server-only` Data Access Layer + Zod-validated Server Actions + typed `env.ts`)
- **CSS-First Tailwind CSS v4** with OKLCH semantic tokens, **shadcn/ui** accessible primitives, and zero-FOUC **System / Light / Dark** theming
- **Strict TypeScript** (`noUncheckedIndexedAccess`, `typedRoutes`, global `PageProps`/`LayoutProps` helpers)
- **Automated Quality Gates** (Biome or ESLint flat config, Vitest + Testing Library, Playwright E2E)

---

## Non-Negotiable Rules

1. **Latest Next.js Bootstrap & Mandatory Boilerplate Cleanup**:
   * ALWAYS bootstrap new projects using `create-next-app@latest` (`npx`, `pnpm create next-app@latest`, or `bun create next-app@latest`) with `--src-dir --app --typescript --tailwind` so the project receives the latest Next.js, React 19, Tailwind CSS v4, and Turbopack defaults.
   * **Mandatory Cleanup Before Building Structure**: Immediately after bootstrapping, strip out starter demo bloat (the default marketing splash inside `src/app/page.tsx`, unused template SVGs in `public/` such as `next.svg`, `vercel.svg`, `file.svg`, `globe.svg`, `window.svg`, and unlayered CSS overrides in `src/app/globals.css`) while retaining core config files (`package.json`, `next.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `.gitignore`).

2. **Modular Feature-Driven `src/` Directory Layout**:
   * All application code MUST reside inside `src/` following clear architectural boundaries:
     ```text
     src/
     ├── app/                  # App Router: routes, layouts, loading/error boundaries, metadata, API webhooks
     ├── features/             # Self-contained business domain modules (actions, queries, schemas, components)
     ├── components/           # Shared, domain-agnostic UI primitives (ui/, layout/, feedback/)
     ├── server/               # Server-only code: DAL, auth/session verification, DB client, external SDKs
     ├── lib/                  # Pure cross-cutting utilities (cn, result types, formatters, logger, constants)
     ├── hooks/                # Shared client-side hooks (strictly domain-agnostic)
     ├── config/               # Site metadata, navigation definitions, feature flags
     ├── types/                # Shared global TypeScript domain/API contracts
     ├── env.ts                # Zod-validated server & client environment variables (@t3-oss/env-nextjs)
     └── proxy.ts              # Next.js 16 network boundary (replaces middleware.ts)
     ```
   * **Unidirectional Dependency Rule**:
     - `src/app/` may import from `features/`, `components/`, `server/`, `lib/`, `config/`.
     - `src/features/<name>/` may import from `components/`, `server/`, `lib/`, `hooks/`, `types/`, and its own internal files.
     - **NEVER** import internals of one feature from another feature directly; share cross-feature logic via `src/server/`, `src/lib/`, or `src/components/`.
     - `src/components/ui/` MUST stay 100% domain-agnostic (zero imports from `features/` or `server/`).

3. **Thin Route Delegates in `src/app/`**:
   * Route files (`page.tsx`, `layout.tsx`) MUST remain thin orchestrators: await `params`/`searchParams`, compose `<Suspense>` boundaries, invoke DAL queries or feature views, and export SEO `metadata` / `generateMetadata`.
   * Business logic, complex forms, and domain UI MUST live inside `src/features/{feature}/`.
   * ALWAYS await dynamic request APIs (`await props.params`, `await props.searchParams`, `await cookies()`, `await headers()`) and use Next.js global type helpers (`PageProps<'/route'>`, `LayoutProps<'/route'>`, `RouteContext<'/api/...'>`).

4. **Server Components First & Leaf Client Boundaries**:
   * Every component is a **React Server Component (RSC)** by default.
   * Push `'use client'` strictly to the **smallest interactive leaf component** (forms, buttons with handlers, modals, theme toggles). NEVER mark an entire page or layout `'use client'`.
   * Use the **Donut Composition Pattern**: pass Server Components as `children` or props into Client Component wrappers (providers, dialogs, tabs) so server-only subtrees never bloat the client bundle.
   * Eliminate request waterfalls with `Promise.all()`, granular `<Suspense>` streaming, and React `cache()` for per-request deduplication.

5. **Explicit, Opt-In Caching (Next.js 16 Model)**:
   * Treat rendering as dynamic by default. Opt in explicitly with `cacheComponents: true` in `next.config.ts` and the `'use cache'` directive on functions, queries, or components paired with `cacheLife()` and `cacheTag()`.
   * Use `updateTag(tag)` inside Server Actions for immediate **read-your-own-writes** invalidation.
   * Use `revalidateTag(tag, profile)` (ALWAYS passing the mandatory 2nd `cacheLife` profile argument, e.g., `'max'`) for stale-while-revalidate background updates (webhooks, CMS updates).
   * Use `after()` from `next/server` for non-blocking post-response work (audit logging, telemetry, analytics).

6. **Data Access Layer (DAL) & Defense-in-Depth Security**:
   * ALL database queries and sensitive backend calls MUST go through `src/server/dal/` marked with `import 'server-only'` at the top of the file.
   * NEVER rely solely on `src/proxy.ts` for authentication or authorization. `proxy.ts` performs fast optimistic routing/redirects/header injection at the network boundary (Node.js runtime by default; NEVER export `config.runtime` in `proxy.ts`).
   * Every DAL read and every Server Action MUST independently verify the authenticated session and resource ownership (RBAC/ABAC) and return minimal, safe DTOs — never raw database rows containing secrets or PII.
   * Enforce strict environment variable validation in `src/env.ts`; NEVER expose secrets with `NEXT_PUBLIC_`.

7. **Server Actions with Zod & Typed `ActionResult<T>`**:
   * Use Server Actions (`src/features/{feature}/actions/*.action.ts`) for UI mutations; reserve Route Handlers (`src/app/api/**/route.ts`) strictly for webhooks, external integrations, OAuth callbacks, streaming downloads, and health checks (`/api/health`).
   * Treat every Server Action as a public HTTP endpoint: validate ALL inputs with **Zod**, verify auth/permissions, execute the mutation, invalidate cache tags (`updateTag`), and return a discriminated `ActionResult<T>` (`{ ok: true, data }` | `{ ok: false, error, fieldErrors }`).
   * NEVER throw exceptions for expected validation or domain errors; pair actions with React 19 `useActionState` and `useOptimistic`.

8. **Tailwind CSS v4, Accessible UI & Multi-Theme Support**:
   * Use Tailwind CSS v4's CSS-first configuration (`@import "tailwindcss";`, `@custom-variant dark (&:where(.dark, .dark *));`, `@theme inline`) with **OKLCH semantic design tokens** in `src/app/globals.css`. No legacy `tailwind.config.js`.
   * Provide built-in **System / Light / Dark** theming via `next-themes` (`attribute="class"`, `defaultTheme="system"`, `enableSystem`, `disableTransitionOnChange`) with `suppressHydrationWarning` on `<html>` and an accessible `ThemeToggle` component.
   * Enforce WCAG 2.2 AA accessibility (semantic landmarks, keyboard navigation, visible focus rings, ARIA labels, `next/image` with dimensions/`sizes`, `next/font` self-hosted fonts).

9. **Strict TypeScript & React 19 Idioms**:
   * Enable `strict: true`, `noUncheckedIndexedAccess: true`, `noImplicitOverride: true`, and `typedRoutes: true` in `next.config.ts`.
   * ZERO `any` types, ZERO `@ts-ignore`, ZERO unvalidated `as` casts at I/O boundaries. Narrow `unknown` via Zod schemas or type guards.
   * Enable **React Compiler** (`reactCompiler: true` + `babel-plugin-react-compiler`) and avoid manual `useMemo`/`useCallback`/`React.memo` boilerplate unless profiling proves a specific need.
   * NEVER abuse `useEffect` for derived state, data fetching that belongs in RSC, or event responses. Pass `ref` directly as a prop (React 19; no legacy `forwardRef`).

10. **URL-First State & Disciplined Client State**:
    * Store shareable UI state (search, filters, sorting, pagination, active tabs) in URL search params.
    * Keep local ephemeral UI state in `useState` / `useReducer`. Introduce Zustand or TanStack Query v5 ONLY when genuinely warranted (e.g., cross-tree client-only workspace state or real-time polling/infinite client feeds).

11. **Resilience, Observability & Security Headers**:
    * Configure production security headers (`Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) and `poweredByHeader: false` in `next.config.ts`.
    * Always ship root `src/app/error.tsx`, `src/app/global-error.tsx`, `src/app/not-found.tsx`, route-level `loading.tsx`, and `/api/health` readiness endpoint.

12. **Automated Quality & Testing Pyramid**:
    * Configure a fast linter/formatter (**Biome** recommended, or **ESLint 9 flat config + Prettier**).
    * Configure **Vitest + React Testing Library** for unit/component tests and **Playwright** for critical E2E user journeys.
    * Before declaring scaffolding complete, ALWAYS verify `typecheck`, `lint`, `test`, and a clean `next build`.

---

## Project Structure Overview

```text
my-next-app/
├── public/
│   └── images/                       # Static public assets (starter demo SVGs removed)
├── src/
│   ├── app/                          # Next.js App Router (Thin Route Delegates)
│   │   ├── (marketing)/              # Public marketing route group (no URL impact)
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx              # Landing page
│   │   ├── (auth)/                   # Authentication route group
│   │   │   ├── layout.tsx
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── (dashboard)/              # Authenticated app route group
│   │   │   ├── layout.tsx            # App shell (sidebar, header, theme toggle)
│   │   │   └── dashboard/
│   │   │       ├── page.tsx
│   │   │       ├── loading.tsx       # Route-segment Suspense fallback
│   │   │       └── error.tsx         # Route-segment Error Boundary
│   │   ├── api/
│   │   │   └── health/route.ts       # Readiness / liveness probe
│   │   ├── globals.css               # Tailwind CSS v4 + OKLCH semantic tokens
│   │   ├── layout.tsx                # Root layout (next/font, ThemeProvider, metadata)
│   │   ├── loading.tsx               # Root fallback
│   │   ├── error.tsx                 # Root client error boundary
│   │   ├── global-error.tsx          # Catastrophic root layout error boundary
│   │   ├── not-found.tsx             # Custom 404 page
│   │   ├── robots.ts                 # Dynamic robots.txt
│   │   └── sitemap.ts                # Dynamic sitemap.xml
│   │
│   ├── features/                     # Self-Contained Business Domain Modules
│   │   └── {feature-name}/
│   │       ├── actions/              # 'use server' mutations (*.action.ts)
│   │       ├── components/           # Feature-specific Server & Client components
│   │       ├── hooks/                # Feature-specific client hooks (optional)
│   │       ├── schemas/              # Shared Zod validation schemas (*.schema.ts)
│   │       ├── types/                # Feature TypeScript types
│   │       └── __tests__/            # Co-located unit & component tests
│   │
│   ├── components/                   # Shared, Domain-Agnostic UI
│   │   ├── ui/                       # Accessible primitives (shadcn/ui: Button, Input, Card, Dialog...)
│   │   ├── layout/                   # Header, Footer, Container, PageHeader
│   │   ├── providers/                # ThemeProvider & client context wrappers (Donut Pattern)
│   │   └── theme-toggle.tsx          # System / Light / Dark switcher
│   │
│   ├── server/                       # Server-Only Layer (import 'server-only')
│   │   ├── auth/                     # Session verification, RBAC helpers (verifySession)
│   │   ├── dal/                      # Data Access Layer (cached reads, safe DTO projections)
│   │   └── db/                       # Database client / ORM singleton (if applicable)
│   │
│   ├── lib/                          # Pure Shared Utilities
│   │   ├── cn.ts                     # clsx + tailwind-merge helper
│   │   ├── action-result.ts          # Discriminated ActionResult<T> & error helpers
│   │   ├── formatters.ts             # Pure date, currency, number formatters
│   │   └── logger.ts                 # Structured logger (server-safe, PII-redacted)
│   │
│   ├── hooks/                        # Shared Domain-Agnostic Client Hooks
│   ├── config/                       # App & SEO configuration (site.ts, nav.ts)
│   ├── types/                        # Shared cross-cutting types
│   ├── env.ts                        # Zod-validated env vars (@t3-oss/env-nextjs)
│   └── proxy.ts                      # Next.js 16 network boundary (auth redirect, headers)
│
├── tests/
│   ├── setup.ts                      # Vitest + jest-dom setup
│   └── e2e/                          # Playwright end-to-end specs
│       └── home.spec.ts
├── .env.example                      # Documented environment variable contract
├── biome.json                        # (or eslint.config.mjs + .prettierrc)
├── next.config.ts                    # Typed routes, React Compiler, images, security headers
├── playwright.config.ts              # Playwright E2E configuration
├── postcss.config.mjs                # @tailwindcss/postcss
├── tsconfig.json                     # Strict TypeScript + @/* path aliases
├── vitest.config.ts                  # Vitest + React Testing Library configuration
└── package.json
```

---

## Scaffolding Execution Workflow for AI Agents

When instructed to scaffold a new Next.js application, execute these steps in order:

1. **Clarify Stack Choices (Only What Wasn't Specified)**:
   * Inspect the prompt first. If not already specified, ask concise, opinionated questions with defaults:
     1. **Package Manager**: `pnpm` *(Recommended)*, `npm`, or `bun`.
     2. **Linter & Formatter**: **Biome** *(Recommended — single fast Rust tool, built into `create-next-app`)* or **ESLint 9 Flat Config + Prettier**.
     3. **UI Component Layer**: **Tailwind CSS v4 + shadcn/ui (Radix primitives)** *(Recommended)* or **Tailwind CSS v4 only (custom primitives)**.
     4. **Data / Auth Scope**: Frontend-only (consumes external API), Full-stack with Database/ORM (e.g., Drizzle or Prisma + Postgres), or Auth starter (session verification stub ready for Better Auth / Auth.js / Clerk / Supabase).

2. **Bootstrap with Latest Next.js (`create-next-app@latest`)**:
   * Run the official CLI with explicit flags matching the user's choices (example with pnpm + Biome):
     ```bash
     pnpm create next-app@latest <project-name> \
       --typescript \
       --tailwind \
       --biome \
       --app \
       --src-dir \
       --import-alias "@/*" \
       --use-pnpm
     ```
     *(Replace `--biome` with `--eslint` if ESLint was selected; use `npx` or `bun create` for npm/bun.)*

3. **Mandatory Starter Boilerplate Cleanup**:
   * Remove demo SVGs in `public/` (`next.svg`, `vercel.svg`, `file.svg`, `globe.svg`, `window.svg`).
   * Replace default `src/app/page.tsx` and `src/app/globals.css` demo styles before scaffolding the real architecture.

4. **Install Core Architecture & Quality Dependencies**:
   * Core runtime: `zod`, `@t3-oss/env-nextjs`, `server-only`, `next-themes`, `clsx`, `tailwind-merge`, `class-variance-authority`, `lucide-react`.
   * React Compiler & Testing devDependencies: `babel-plugin-react-compiler`, `vitest`, `@vitejs/plugin-react`, `@testing-library/react`, `@testing-library/dom`, `@testing-library/jest-dom`, `jsdom`, `vite-tsconfig-paths`, `@playwright/test`.
   * If **shadcn/ui** was chosen, initialize it (`pnpm dlx shadcn@latest init`) or scaffold clean Tailwind v4 + Radix primitives in `src/components/ui/`.
   * Consult [project-scaffolding.md](references/project-scaffolding.md) for exact packages and scripts.

5. **Configure Hardened Project Configs**:
   * `next.config.ts`: `typedRoutes: true`, `reactCompiler: true`, `poweredByHeader: false`, `images.remotePatterns`, security headers, and `cacheComponents: true` (when opting into explicit `'use cache'`).
   * `tsconfig.json`: `strict: true`, `noUncheckedIndexedAccess: true`, `noImplicitOverride: true`, `@/*` -> `./src/*`, `.next/types/**/*.ts`.
   * `src/env.ts` & `.env.example`: fail-fast Zod environment validation.
   * `biome.json` (or `eslint.config.mjs`), `vitest.config.ts`, `playwright.config.ts`.

6. **Create Modular `src/` Directory Skeleton**:
   * Establish `src/app/`, `src/features/`, `src/components/{ui,layout,providers}/`, `src/server/{auth,dal}/`, `src/lib/`, `src/hooks/`, `src/config/`, `src/types/`.

7. **Configure Styling, Design Tokens & Multi-Theme System**:
   * Write Tailwind CSS v4 `src/app/globals.css` with `@custom-variant dark`, `@theme inline`, and OKLCH light/dark semantic variables.
   * Create `src/lib/cn.ts`, `src/components/providers/theme-provider.tsx`, `src/components/theme-toggle.tsx`, and core UI primitives (`Button`, `Card`, `Input`).
   * Wire `src/app/layout.tsx` with `next/font` (`Geist` / `Inter`), `suppressHydrationWarning`, `ThemeProvider`, and structured `Metadata`.
   * Consult [ui-styling-and-theming.md](references/ui-styling-and-theming.md).

8. **Wire Network Boundary, Security, DAL & Action Primitives**:
   * Create `src/proxy.ts` (`export function proxy(request: NextRequest)` — no `runtime` config!).
   * Create `src/lib/action-result.ts` (`ActionResult<T>`, `ok()`, `fail()`).
   * Create `src/server/auth/session.ts` (`import 'server-only'`, React `cache()`-wrapped `verifySession()`).
   * Create `src/app/api/health/route.ts` and route boundaries (`error.tsx`, `global-error.tsx`, `not-found.tsx`, `loading.tsx`, `robots.ts`, `sitemap.ts`).
   * Consult [data-access-actions-and-security.md](references/data-access-actions-and-security.md) and [architecture-and-routing.md](references/architecture-and-routing.md).

9. **Scaffold Initial Feature Module(s)**:
   * Build the first domain feature inside `src/features/{feature}/` (Zod schema, DAL query with `server-only`, Server Action returning `ActionResult<T>`, Server/Client view components) and wire thin route delegates in `src/app/`.
   * Consult [server-client-and-caching.md](references/server-client-and-caching.md).

10. **Add Baseline Tests & Run Full Verification**:
    * Add at least one Vitest unit/component test and one Playwright smoke test (`tests/e2e/home.spec.ts`).
    * Run and confirm all quality gates pass cleanly:
      ```bash
      pnpm run typecheck
      pnpm run lint
      pnpm run test
      pnpm run build
      ```

---

## References

- [Project Scaffolding, Config & Tooling](references/project-scaffolding.md)
- [Architecture, App Router & Routing Conventions](references/architecture-and-routing.md)
- [Server/Client Boundaries, Caching & State](references/server-client-and-caching.md)
- [Data Access Layer, Server Actions & Security](references/data-access-actions-and-security.md)
- [Tailwind CSS v4, Accessible UI & Theming](references/ui-styling-and-theming.md)
- [Coding Standards, React 19 Idioms & Testing](references/coding-standards-and-testing.md)
