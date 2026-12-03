# Project Scaffolding, Configuration & Tooling Reference

This reference provides exact CLI bootstrap commands, boilerplate cleanup steps, hardened configuration files (`next.config.ts`, `tsconfig.json`, `src/env.ts`, `biome.json`), and `package.json` scripts for production Next.js 16+ applications.

---

## 1. Bootstrapping with Latest `create-next-app`

Always initialize new projects with `@latest` so the workspace receives Next.js 16+, React 19+, Tailwind CSS v4, and Turbopack defaults.

### Option A: `pnpm` + Biome *(Recommended)*
```bash
pnpm create next-app@latest my-next-app \
  --typescript \
  --tailwind \
  --biome \
  --app \
  --src-dir \
  --import-alias "@/*" \
  --use-pnpm
```

### Option B: `npm` + ESLint
```bash
npx create-next-app@latest my-next-app \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --import-alias "@/*" \
  --use-npm
```

### Option C: `bun` + Biome
```bash
bun create next-app@latest my-next-app \
  --typescript \
  --tailwind \
  --biome \
  --app \
  --src-dir \
  --import-alias "@/*" \
  --use-bun
```

---

## 2. Mandatory Starter Boilerplate Cleanup

Immediately after `create-next-app` finishes — BEFORE building features — remove starter demo clutter:

1. **Delete unused template SVGs** in `public/`:
   - `public/next.svg`
   - `public/vercel.svg`
   - `public/file.svg`
   - `public/globe.svg`
   - `public/window.svg`
2. **Replace demo `src/app/page.tsx`** with a clean feature delegate (or move public landing page into `src/app/(marketing)/page.tsx`).
3. **Replace starter `src/app/globals.css`** with the Tailwind CSS v4 OKLCH token architecture (see [ui-styling-and-theming.md](ui-styling-and-theming.md)).
4. **Retain essential root files**: `package.json`, `next.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `biome.json` (or `eslint.config.mjs`), `.gitignore`.

---

## 3. Core Architecture Dependencies

Install production runtime essentials:
```bash
pnpm add zod @t3-oss/env-nextjs server-only next-themes clsx tailwind-merge class-variance-authority lucide-react
```

Install React Compiler, type tooling, and testing devDependencies:
```bash
pnpm add -D babel-plugin-react-compiler vitest @vitejs/plugin-react @testing-library/react @testing-library/dom @testing-library/jest-dom jsdom vite-tsconfig-paths @playwright/test
```

### Optional Add-Ons (Install Only When Needed)
- **shadcn/ui (Radix Accessible Primitives)**:
  ```bash
  pnpm dlx shadcn@latest init
  pnpm dlx shadcn@latest add button card input label badge dialog dropdown-menu sonner
  ```
- **URL Search Params State (`nuqs`)**:
  ```bash
  pnpm add nuqs
  ```
- **Client-side Server Cache / Polling / Infinite Feeds (only if RSC + Server Actions aren't enough)**:
  ```bash
  pnpm add @tanstack/react-query
  ```
- **Complex Client-Only Workspace State**:
  ```bash
  pnpm add zustand
  ```

---

## 4. Production `next.config.ts`

```ts
import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-DNS-Prefetch-Control", value: "on" },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
];

const nextConfig: NextConfig = {
  // Stable in Next.js 16: automatic memoization via babel-plugin-react-compiler
  reactCompiler: true,

  // Stable in Next.js 16: compile-time route validation for <Link>, redirect(), router.push()
  typedRoutes: true,

  // Opt-in explicit caching ('use cache', cacheLife, cacheTag, Partial Prerendering)
  // Enable when adopting the Next.js 16 Cache Components model across your app
  cacheComponents: true,

  // Remove X-Powered-By: Next.js fingerprinting header
  poweredByHeader: false,

  // Standalone output for lean Docker / container deployments (optional)
  // output: "standalone",

  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      // Explicitly allow only trusted external image hosts
      // {
      //   protocol: "https",
      //   hostname: "cdn.example.com",
      //   pathname: "/assets/**",
      // },
    ],
  },

  logging: {
    fetches: {
      fullUrl: process.env.NODE_ENV === "development",
    },
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
```

> **Note on `cacheComponents: true`**: Enabling `cacheComponents` enforces that any dynamic data access (`cookies()`, `headers()`, `searchParams`, uncached DB reads) must live inside a `<Suspense>` boundary or be explicitly cached with `'use cache'`. This prevents accidental full-route dynamic bailouts and guarantees instant static shells.

---

## 5. Strict `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "noFallthroughCasesInSwitch": true,
    "forceConsistentCasingInFileNames": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "react-jsx",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": [
    "next-env.d.ts",
    "**/*.ts",
    "**/*.tsx",
    ".next/types/**/*.ts",
    ".next/dev/types/**/*.ts"
  ],
  "exclude": ["node_modules"]
}
```

Why these compiler flags matter:
- **`noUncheckedIndexedAccess: true`**: Indexing arrays/records (`items[0]`, `dict[key]`) yields `T | undefined`, eliminating an entire class of runtime `Cannot read properties of undefined` bugs.
- **`noImplicitOverride: true`**: Prevents accidental shadowing in class hierarchies (e.g., custom domain errors).
- **`.next/types/**/*.ts`**: Includes Next.js generated `PageProps`, `LayoutProps`, `RouteContext`, and `typedRoutes` declarations.

---

## 6. Validated Environment Variables (`src/env.ts`)

Never scatter raw `process.env.FOO!` across the codebase. Validate all server and client variables at startup with `@t3-oss/env-nextjs` and `zod`:

```ts
// src/env.ts
import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  /**
   * Server-only environment variables.
   * Accessing any of these from a Client Component throws immediately.
   */
  server: {
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    DATABASE_URL: z.url().optional(),
    AUTH_SECRET: z.string().min(32).optional(),
  },

  /**
   * Client-safe environment variables (MUST be prefixed with NEXT_PUBLIC_).
   * Never place API keys, tokens, or secrets here.
   */
  client: {
    NEXT_PUBLIC_APP_URL: z.url().default("http://localhost:3000"),
    NEXT_PUBLIC_APP_NAME: z.string().min(1).default("NextApp"),
  },

  /**
   * Explicit destructuring is required for Next.js static bundling of NEXT_PUBLIC_* vars.
   */
  runtimeEnv: {
    NODE_ENV: process.env.NODE_ENV,
    DATABASE_URL: process.env.DATABASE_URL,
    AUTH_SECRET: process.env.AUTH_SECRET,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  },

  /**
   * Skip validation in Docker image builds where runtime secrets are injected later.
   */
  skipValidation: Boolean(process.env.SKIP_ENV_VALIDATION),
  emptyStringAsUndefined: true,
});
```

And always commit a documented `.env.example` (never commit `.env` or `.env.local`):
```dotenv
# Public application settings
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_APP_NAME="MyNextApp"

# Server-only secrets (never prefix with NEXT_PUBLIC_)
# DATABASE_URL="postgresql://user:password@localhost:5432/mydb"
# AUTH_SECRET="replace-with-at-least-32-random-characters"
```

---

## 7. Linting & Formatting Configuration

### Option A: Biome (`biome.json`) *(Recommended)*
```json
{
  "$schema": "https://biomejs.dev/schemas/2.0.0/schema.json",
  "vcs": {
    "enabled": true,
    "clientKind": "git",
    "useIgnoreFile": true
  },
  "files": {
    "ignoreUnknown": true,
    "includes": ["src/**", "tests/**", "*.ts", "*.mjs"]
  },
  "formatter": {
    "enabled": true,
    "indentStyle": "space",
    "indentWidth": 2,
    "lineWidth": 100
  },
  "linter": {
    "enabled": true,
    "rules": {
      "recommended": true,
      "correctness": {
        "noUnusedImports": "error",
        "noUnusedVariables": "error"
      },
      "suspicious": {
        "noExplicitAny": "error"
      },
      "a11y": {
        "recommended": true
      }
    }
  },
  "javascript": {
    "formatter": {
      "quoteStyle": "double",
      "semicolons": "always"
    }
  }
}
```

### Option B: ESLint 9 Flat Config (`eslint.config.mjs`)
When choosing ESLint instead of Biome, keep `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript` enabled, plus Prettier (`eslint-config-prettier`) to avoid formatting rule conflicts.

---

## 8. Standardized `package.json` Scripts

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "typecheck": "next typegen && tsc --noEmit",
    "lint": "biome check .",
    "lint:fix": "biome check --write .",
    "format": "biome format --write .",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "check": "pnpm run typecheck && pnpm run lint && pnpm run test"
  }
}
```
*(In Next.js 16, `next dev` and `next build` use Turbopack by default — no `--turbopack` flag needed. Running `next typegen` before `tsc --noEmit` ensures generated route types exist in CI even before a full build.)*
