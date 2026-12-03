# Coding Standards, React 19 Idioms & Testing Reference

This reference establishes the TypeScript, React 19, naming, logging, Vitest, and Playwright engineering standards expected across every file in the codebase.

---

## 1. Strict TypeScript Standards

1. **Zero `any` & Zero `@ts-ignore`**:
   - Use `unknown` at untrusted boundaries (JSON responses, `FormData`, catch blocks, webhook payloads) and narrow with **Zod** or explicit type guards.
   - If a compiler workaround is genuinely unavoidable due to a third-party bug, use `@ts-expect-error` with an explanatory comment and issue link.
2. **Respect `noUncheckedIndexedAccess`**:
   - Never assume `items[0]` is defined; guard it (`const first = items[0]; if (!first) return null;`) instead of using non-null assertions (`!`).
3. **Prefer `as const satisfies` for Config & Lookup Tables**:
   ```ts
   export const STATUS_META = {
     active: { label: "Active", tone: "success" },
     archived: { label: "Archived", tone: "muted" },
   } as const satisfies Record<string, { label: string; tone: string }>;

   export type ProjectStatus = keyof typeof STATUS_META;
   ```
4. **Discriminated Unions + Exhaustive `never` Checks**:
   ```ts
   function assertNever(value: never): never {
     throw new Error(`Unhandled discriminated union member: ${String(value)}`);
   }
   ```
5. **Type-Only Imports**:
   - Always use `import type { ... }` for types so bundlers and linters keep runtime imports crisp and cycle-free.

---

## 2. React 19 & React Compiler Idioms

1. **Let the React Compiler Memoize**:
   - With `reactCompiler: true`, do **not** litter components with manual `useMemo`, `useCallback`, or `React.memo`. Write clean, idiomatic React and only reach for manual memoization when React DevTools Profiler proves a bottleneck.
2. **Pass `ref` as a Regular Prop**:
   - In React 19, function components accept `ref` directly via props (`ComponentProps<"input">`). Do **not** wrap new components in legacy `React.forwardRef`.
3. **Avoid `useEffect` Anti-Patterns ("You Might Not Need an Effect")**:
   - ❌ Computing derived state (`useEffect(() => setFullName(first + last), [first, last])`) → ✅ Compute directly during render (`const fullName = \`\${first} \${last}\``).
   - ❌ Resetting component state when a prop changes (`useEffect(() => setDraft(""), [itemId])`) → ✅ Pass `key={itemId}` on the child component.
   - ❌ Fetching initial page data in `useEffect` → ✅ Fetch in a Server Component via the DAL and stream with `<Suspense>`.
   - ❌ Firing mutations or analytics inside `useEffect` on user interaction → ✅ Run directly inside event handlers or Server Actions.
   - ✅ Reserve `useEffect` strictly for synchronizing with external systems (browser subscriptions, third-party DOM widgets, timers).
4. **Use React 19 Form & Async Primitives**:
   - `useActionState` for Server Action form state and pending indicators.
   - `useOptimistic` for instant perceived responsiveness during mutations.
   - `useSyncExternalStore` for hydration-safe browser store/subscription reads.
5. **Small, Cohesive Components**:
   - Keep components focused on one responsibility. Extract reusable UI primitives to `src/components/ui/` and domain sub-components to `src/features/{feature}/components/`.

---

## 3. File & Symbol Naming Conventions

| Artifact | File Naming (kebab-case) | Exported Symbol |
| :--- | :--- | :--- |
| React Component | `project-card.tsx` | `export function ProjectCard()` (named export) |
| App Router Special File | `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx` | `export default ...` (required by Next.js) |
| Server Action | `create-project.action.ts` | `export async function createProjectAction(...)` |
| Data Access Layer | `projects.dal.ts` | `export const listMyProjects = cache(...)` |
| Zod Schema | `project.schema.ts` | `export const createProjectSchema = z.object(...)` |
| Client Hook | `use-media-query.ts` | `export function useMediaQuery(...)` |
| Unit / Component Test | `project-card.test.tsx` | `describe("ProjectCard", ...)` |
| E2E Test | `tests/e2e/projects.spec.ts` | `test("creates a project", ...)` |

> **Named Exports Everywhere (Except Next.js File Conventions)**: Prefer named exports for components, hooks, actions, and utilities so refactoring, auto-imports, and grepping remain consistent across the repository.

---

## 4. Structured Logging (`src/lib/logger.ts`)

Avoid scattered `console.log` debugging in production code. Use a structured logger that outputs JSON in production and never logs secrets, tokens, passwords, or raw cookies:

```ts
// src/lib/logger.ts
type LogLevel = "info" | "warn" | "error";

interface LogContext {
  [key: string]: unknown;
}

const REDACTED_KEYS = new Set(["password", "token", "authorization", "cookie", "secret"]);

function sanitize(context?: LogContext): LogContext | undefined {
  if (!context) return undefined;
  return Object.fromEntries(
    Object.entries(context).map(([key, value]) => [
      key,
      REDACTED_KEYS.has(key.toLowerCase()) ? "[REDACTED]" : value,
    ]),
  );
}

function write(level: LogLevel, event: string, context?: LogContext) {
  const payload = {
    level,
    event,
    timestamp: new Date().toISOString(),
    ...(sanitize(context) ?? {}),
  };

  const sink = level === "error" ? console.error : level === "warn" ? console.warn : console.info;
  sink(JSON.stringify(payload));
}

export const logger = {
  info: (event: string, context?: LogContext) => write("info", event, context),
  warn: (event: string, context?: LogContext) => write("warn", event, context),
  error: (event: string, context?: LogContext) => write("error", event, context),
};
```

---

## 5. Testing Pyramid: Vitest + React Testing Library + Playwright

### Unit & Component Testing (`vitest.config.ts`)
```ts
// vitest.config.ts
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    exclude: ["tests/e2e/**", "node_modules/**"],
  },
});
```

```ts
// tests/setup.ts
import "@testing-library/jest-dom/vitest";
```

#### Example Unit & Component Test (`src/components/ui/__tests__/button.test.tsx`)
```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button } from "@/components/ui/button";

describe("Button", () => {
  it("renders accessible button with default type='button'", () => {
    render(<Button>Save changes</Button>);
    const button = screen.getByRole("button", { name: "Save changes" });
    expect(button).toBeInTheDocument();
    expect(button).toHaveAttribute("type", "button");
  });
});
```

### End-to-End Testing (`playwright.config.ts`)
Always test async Server Components, routing, `proxy.ts`, Server Actions, and full user flows against a real built server using Playwright:

```ts
// playwright.config.ts
import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.PORT ?? 3000);
const BASE_URL = process.env.PLAYWRIGHT_BASE_URL ?? `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "html",
  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: {
    command: process.env.CI ? "pnpm run start" : "pnpm run dev",
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
  },
});
```

#### Baseline E2E Smoke Spec (`tests/e2e/home.spec.ts`)
```ts
import { expect, test } from "@playwright/test";

test("renders homepage and healthy API endpoint", async ({ page, request }) => {
  const health = await request.get("/api/health");
  expect(health.ok()).toBeTruthy();

  await page.goto("/");
  await expect(page.getByRole("main")).toBeVisible();
});
```

---

## 6. Definition of Done (Verification Gate)

Before marking any Next.js scaffolding or feature task complete, ALL four checks MUST pass with zero errors:

```bash
pnpm run typecheck   # next typegen && tsc --noEmit
pnpm run lint        # biome check . (or eslint)
pnpm run test        # vitest run
pnpm run build       # next build (Turbopack production compilation)
```
