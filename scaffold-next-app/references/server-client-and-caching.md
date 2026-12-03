# Server/Client Boundaries, Explicit Caching & State Reference

This reference codifies the React Server Component (RSC) composition model, waterfall elimination, Next.js 16 explicit caching (`'use cache'`, `cacheLife`, `cacheTag`, `updateTag`, `revalidateTag`), `after()`, and state management discipline.

---

## 1. Server Components First & The Donut Pattern

Every component under `src/` is a **Server Component by default**. Only add `'use client'` at the **interactive leaves** of the UI tree.

### Decision Matrix: Server Component vs. Client Component

| Need | Server Component | Client Component (`'use client'`) |
| :--- | :---: | :---: |
| Fetch data from DB, DAL, or internal API | ✅ | ❌ |
| Access secrets, cookies, headers, `server-only` modules | ✅ | ❌ |
| Heavy formatting/parsing libraries (Markdown, syntax highlighting, date-fns locales) | ✅ (0 KB shipped to browser) | ❌ |
| `useState`, `useReducer`, `useActionState`, `useOptimistic`, `useEffect` | ❌ | ✅ |
| Browser APIs (`window`, `localStorage`, `ResizeObserver`, `IntersectionObserver`) | ❌ | ✅ |
| Event listeners (`onClick`, `onChange`, `onSubmit`) | ❌ | ✅ |

### The Donut Composition Pattern (Passing Server Components into Client Wrappers)
NEVER convert a parent layout or server-rendered subtree into a Client Component just to wrap it in a stateful modal, sidebar, or context provider. Pass Server Components as `children` or named ReactNode props:

```tsx
// src/components/layout/collapsible-sidebar.tsx
"use client";

import { useState, type ReactNode } from "react";

export function CollapsibleSidebar({
  header,
  children,
}: {
  header: ReactNode;
  children: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside data-collapsed={collapsed} className="border-r border-border">
      <div className="flex items-center justify-between p-4">
        {header}
        <button type="button" onClick={() => setCollapsed((c) => !c)}>
          Toggle
        </button>
      </div>
      {!collapsed ? children : null}
    </aside>
  );
}
```

```tsx
// src/app/(dashboard)/layout.tsx (Server Component)
import { CollapsibleSidebar } from "@/components/layout/collapsible-sidebar";
import { WorkspaceBrand } from "@/components/layout/workspace-brand"; // Server Component
import { SidebarNav } from "@/components/layout/sidebar-nav"; // Server Component

export default function DashboardLayout(props: LayoutProps<"/">) {
  return (
    <div className="flex min-h-screen">
      <CollapsibleSidebar header={<WorkspaceBrand />}>
        <SidebarNav />
      </CollapsibleSidebar>
      <main className="flex-1">{props.children}</main>
    </div>
  );
}
```
Here, `WorkspaceBrand` and `SidebarNav` remain 100% Server Components even though they render inside a Client Component wrapper.

---

## 2. Eliminating Request Waterfalls

Sequential `await` calls for independent data are the #1 performance bug in App Router apps.

### Parallel Data Fetching (`Promise.all` / `Promise.allSettled`)
```tsx
// ❌ Bad: Sequential waterfall (300ms + 250ms = 550ms)
const metrics = await getDashboardMetrics(orgId);
const recentActivity = await getRecentActivity(orgId);

// ✅ Good: Concurrent execution (max(300ms, 250ms) = 300ms)
const [metrics, recentActivity] = await Promise.all([
  getDashboardMetrics(orgId),
  getRecentActivity(orgId),
]);
```

### Granular Streaming with `<Suspense>`
Don't block fast above-the-fold content waiting for a slow analytics query. Stream each independent async Server Component inside its own `<Suspense>` boundary:

```tsx
import { Suspense } from "react";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <DashboardHeader /> {/* Renders instantly */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Suspense fallback={<KpiGridSkeleton />}>
          <KpiSummarySection /> {/* Streams as soon as ready */}
        </Suspense>
        <Suspense fallback={<FeedSkeleton />}>
          <ActivityFeedSection /> {/* Streams independently */}
        </Suspense>
      </div>
    </div>
  );
}
```

### Per-Request Deduplication (`React.cache`)
Wrap repeated per-request server lookups (like `verifySession()` or `getProjectById(id)` called in both `generateMetadata` and `Page`) with React's `cache()` so the database is hit only **once per request**:

```ts
import "server-only";
import { cache } from "react";

export const getProjectById = cache(async (projectId: string) => {
  // Executes once per request even if called in layout, generateMetadata, and page
  return db.project.findUnique({ where: { id: projectId } });
});
```

---

## 3. Explicit Caching in Next.js 16 (`'use cache'`)

Next.js 16 replaces opaque implicit caching with **Cache Components** (`cacheComponents: true` in `next.config.ts`). Everything runs dynamically by default unless you explicitly opt in with `'use cache'`.

### Caching a Data Query Function
```ts
// src/server/dal/catalog.dal.ts
import "server-only";
import { cacheLife, cacheTag } from "next/cache";

export async function getFeaturedProducts() {
  "use cache";
  cacheLife("hours"); // Built-in profiles: 'seconds' | 'minutes' | 'hours' | 'days' | 'weeks' | 'max'
  cacheTag("products", "featured-products");

  return db.product.findMany({
    where: { featured: true },
    select: {
      id: true,
      slug: true,
      name: true,
      priceCents: true,
      imageUrl: true,
    },
    orderBy: { createdAt: "desc" },
  });
}
```

### Caching a Server Component Fragment
```tsx
import { cacheLife, cacheTag } from "next/cache";
import { getFeaturedProducts } from "@/server/dal/catalog.dal";

export async function FeaturedProductsGrid() {
  "use cache";
  cacheLife("hours");
  cacheTag("featured-products");

  const products = await getFeaturedProducts();
  return (
    <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => (
        <article key={product.id}>{product.name}</article>
      ))}
    </section>
  );
}
```

### Caching Rules to Follow Strictly
1. **NEVER read `cookies()` or `headers()` directly inside a `'use cache'` function** (unless using `'use cache: private'` for per-user isolated caches). Instead, read request-scoped auth outside the cached function and pass non-sensitive parameters (like `organizationId`) as arguments — arguments automatically become part of the cache key.
2. **Always pair `'use cache'` with both `cacheLife(...)` and `cacheTag(...)`** so TTL and invalidation semantics are explicit and auditable.
3. **Never cache secrets or cross-tenant data without tenant-scoped keys and tags** (e.g., `cacheTag(\`org:\${orgId}:projects\`)`).

---

## 4. Cache Invalidation: `updateTag` vs. `revalidateTag`

Next.js 16 separates immediate consistency from background stale-while-revalidate:

| API | Where Used | Semantics | When to Choose |
| :--- | :--- | :--- | :--- |
| `updateTag(tag)` | Server Actions ONLY | **Read-your-own-writes** (immediate expiration) | User just created/edited/deleted an item and must see the updated result immediately |
| `revalidateTag(tag, profile)` | Server Actions & Route Handlers | **Stale-While-Revalidate (SWR)** — 2nd `cacheLife` profile arg is **REQUIRED** | CMS webhooks, background syncs, high-traffic pages where brief staleness is acceptable |
| `revalidatePath(path)` | Server Actions & Route Handlers | Route-level invalidation | Fallback when invalidating an entire route tree rather than fine-grained entity tags |

```ts
// Inside a Server Action (immediate read-your-own-writes):
import { updateTag } from "next/cache";
updateTag(`org:${session.orgId}:projects`);

// Inside a CMS Webhook Route Handler (stale-while-revalidate):
import { revalidateTag } from "next/cache";
revalidateTag("featured-products", "max"); // 2nd argument is mandatory in Next.js 16
```

---

## 5. Non-Blocking Post-Response Work (`after`)

Use `after()` from `next/server` in Server Components, Server Actions, or Route Handlers to run audit logging, analytics, or webhook notifications **after** the response is flushed to the user without adding latency:

```ts
import { after } from "next/server";
import { logger } from "@/lib/logger";

export async function createProjectAction(/* ... */) {
  // ... perform core mutation ...

  after(async () => {
    logger.info("project.created", { projectId: created.id, userId: session.userId });
  });

  return ok({ id: created.id });
}
```

---

## 6. State Management Discipline

Follow a strict hierarchy from simplest/most native to heaviest:

1. **Server State (Default)**: Fetch in Server Components via DAL, mutate via Server Actions + `updateTag()`. Zero client cache boilerplate.
2. **URL State (`searchParams` / `nuqs`)**: Search queries, pagination, sorting, date ranges, active tabs, and filters belong in the URL so pages are bookmarkable, shareable, and SSR-friendly.
3. **Local Component State (`useState` / `useReducer` / `useOptimistic`)**: Form inputs, open/closed disclosures, optimistic UI feedback.
4. **Global Client UI State (`zustand` — optional)**: Use ONLY for cross-tree ephemeral client state (e.g., command palette state, multi-step wizard drafts, audio player state). NEVER duplicate server entities in Zustand.
5. **Client Server-State Cache (`@tanstack/react-query` — optional)**: Introduce ONLY when a screen truly requires client-side polling, infinite bidirectional scrolling, WebSocket cache patching, or offline mutations.
