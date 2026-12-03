# Data Access Layer, Server Actions & Security Reference

This reference implements Vercel's official **Defense-in-Depth** security architecture for Next.js 16: `src/proxy.ts` as a thin network boundary, `server-only` Data Access Layer (DAL) with DTO projections, Zod-validated Server Actions returning typed `ActionResult<T>`, and strict Route Handler scoping.

---

## 1. Network Boundary: `src/proxy.ts` (Replaces `middleware.ts`)

In Next.js 16, `middleware.ts` is renamed to **`src/proxy.ts`** and runs on the **Node.js runtime** by default.

### Rules for `src/proxy.ts`
1. MUST export a function named `proxy` (named or default export).
2. MUST NOT export `config.runtime` (declaring `runtime: "edge"` or `"nodejs"` inside `proxy.ts` causes a build error in Next.js 16).
3. Keep `proxy.ts` fast and lightweight: perform **optimistic** cookie-presence redirects, locale routing, request ID headers, or security headers.
4. **NEVER treat `proxy.ts` as your sole security boundary.** Always verify cryptographic sessions and resource authorization inside the DAL and Server Actions.

```ts
// src/proxy.ts
import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_PREFIXES = ["/dashboard", "/projects", "/settings"] as const;
const AUTH_ROUTES = ["/login", "/register"] as const;

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSessionCookie = Boolean(request.cookies.get("session")?.value);

  const isProtected = PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));

  // Optimistic redirect only — real verification happens in verifySession() inside the DAL
  if (isProtected && !hasSessionCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthRoute && hasSessionCookie) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-request-id", crypto.randomUUID());

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
```

---

## 2. Session Verification (`src/server/auth/session.ts`)

Wrap session verification in `import "server-only"` and React `cache()` so every DAL call and Server Action can call `verifySession()` freely without redundant verification work within the same request:

```ts
// src/server/auth/session.ts
import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export interface AuthenticatedSession {
  userId: string;
  orgId: string;
  role: "owner" | "admin" | "member";
}

/**
 * Reads and cryptographically verifies the current session cookie.
 * Returns null when unauthenticated (safe for optional-auth pages).
 */
export const getSession = cache(async (): Promise<AuthenticatedSession | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get("session")?.value;

  if (!token) {
    return null;
  }

  // Replace with your real JWT / session DB / Better Auth / Auth.js verification
  return verifySessionToken(token);
});

/**
 * Enforces authentication in Server Components and DAL reads.
 * Redirects unauthenticated visitors to /login.
 */
export const verifySession = cache(async (): Promise<AuthenticatedSession> => {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }
  return session;
});

async function verifySessionToken(_token: string): Promise<AuthenticatedSession | null> {
  // Implement HMAC/JWT signature check or DB session lookup here
  return null;
}
```

---

## 3. Data Access Layer (`src/server/dal/`)

Every read against your database or private upstream service lives in `src/server/dal/*.dal.ts`:
- Begins with `import "server-only";` — attempting to import it from a Client Component fails at **build time**.
- Verifies authentication and tenant/resource authorization before querying.
- Projects **explicit safe DTOs** — NEVER return raw database rows (`SELECT *` / unfiltered ORM models) that could leak `passwordHash`, `stripeCustomerId`, `internalNotes`, or tokens into serialized RSC payloads.

```ts
// src/server/dal/projects.dal.ts
import "server-only";
import { cache } from "react";
import { verifySession } from "@/server/auth/session";

export interface ProjectSummaryDto {
  id: string;
  name: string;
  status: "active" | "archived";
  updatedAt: string;
}

export const listMyProjects = cache(async (): Promise<ProjectSummaryDto[]> => {
  const session = await verifySession();

  // Always scope queries by verified tenant / user ownership
  const rows = await db.project.findMany({
    where: { orgId: session.orgId },
    select: {
      id: true,
      name: true,
      status: true,
      updatedAt: true,
    },
    orderBy: { updatedAt: "desc" },
  });

  // Explicit DTO mapping guarantees no accidental secret serialization
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    status: row.status,
    updatedAt: row.updatedAt.toISOString(),
  }));
});
```

---

## 4. Typed `ActionResult<T>` Primitive (`src/lib/action-result.ts`)

Never throw exceptions for expected validation errors, permission denials, or domain rule violations in Server Actions (in production, Next.js strips thrown error messages to prevent leaking internals). Use a discriminated union instead:

```ts
// src/lib/action-result.ts
export type FieldErrors = Record<string, string[] | undefined>;

export type ActionResult<TData = void> =
  | { ok: true; data: TData }
  | {
      ok: false;
      code:
        | "VALIDATION_ERROR"
        | "UNAUTHORIZED"
        | "FORBIDDEN"
        | "NOT_FOUND"
        | "CONFLICT"
        | "INTERNAL_ERROR";
      message: string;
      fieldErrors?: FieldErrors;
    };

export function ok<TData>(data: TData): ActionResult<TData> {
  return { ok: true, data };
}

export function fail(
  code: Extract<ActionResult<never>, { ok: false }>["code"],
  message: string,
  fieldErrors?: FieldErrors,
): ActionResult<never> {
  return fieldErrors ? { ok: false, code, message, fieldErrors } : { ok: false, code, message };
}
```

---

## 5. Server Actions Pattern (`src/features/{feature}/actions/`)

Every Server Action is a **publicly reachable HTTP POST endpoint**. Always execute these 5 steps in order:
1. **Authenticate & Authorize** (`getSession()`, role/ownership check).
2. **Validate & Parse Input** with Zod (`safeParse`).
3. **Execute Domain Mutation** scoped to the verified user/tenant.
4. **Invalidate Cache Tags** via `updateTag(...)` for instant consistency.
5. **Return `ActionResult<T>`** (and log asynchronously via `after()`).

### Shared Validation Schema (`src/features/projects/schemas/project.schema.ts`)
```ts
import { z } from "zod";

export const createProjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Project name must be at least 2 characters.")
    .max(80, "Project name must be 80 characters or fewer."),
  summary: z.string().trim().max(300, "Summary must be 300 characters or fewer.").optional(),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
```

### Server Action (`src/features/projects/actions/create-project.action.ts`)
```ts
"use server";

import { updateTag } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { fail, ok, type ActionResult } from "@/lib/action-result";
import { logger } from "@/lib/logger";
import { getSession } from "@/server/auth/session";
import { createProjectSchema } from "@/features/projects/schemas/project.schema";

export async function createProjectAction(
  _prevState: ActionResult<{ id: string }> | null,
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  // 1. Authenticate & authorize
  const session = await getSession();
  if (!session) {
    return fail("UNAUTHORIZED", "You must be signed in to create a project.");
  }

  if (session.role === "member") {
    return fail("FORBIDDEN", "You do not have permission to create projects.");
  }

  // 2. Validate untrusted input
  const parsed = createProjectSchema.safeParse({
    name: formData.get("name"),
    summary: formData.get("summary") || undefined,
  });

  if (!parsed.success) {
    return fail(
      "VALIDATION_ERROR",
      "Please fix the highlighted fields.",
      z.flattenError(parsed.error).fieldErrors,
    );
  }

  try {
    // 3. Persist scoped to verified orgId
    const created = await db.project.create({
      data: {
        orgId: session.orgId,
        createdById: session.userId,
        name: parsed.data.name,
        summary: parsed.data.summary ?? "",
      },
      select: { id: true },
    });

    // 4. Instant read-your-own-writes invalidation
    updateTag(`org:${session.orgId}:projects`);

    // 5. Non-blocking audit log
    after(() => {
      logger.info("project.created", { projectId: created.id, orgId: session.orgId });
    });

    return ok({ id: created.id });
  } catch (error) {
    logger.error("project.create_failed", { orgId: session.orgId, error });
    return fail("INTERNAL_ERROR", "Unable to create project right now. Please try again.");
  }
}
```

### React 19 Form Consumer (`useActionState`)
```tsx
"use client";

import { useActionState } from "react";
import { createProjectAction } from "@/features/projects/actions/create-project.action";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function CreateProjectForm() {
  const [state, formAction, isPending] = useActionState(createProjectAction, null);

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="project-name" className="text-sm font-medium">
          Project name
        </label>
        <Input
          id="project-name"
          name="name"
          required
          aria-invalid={Boolean(state && !state.ok && state.fieldErrors?.name)}
        />
        {state && !state.ok && state.fieldErrors?.name?.[0] ? (
          <p role="alert" className="text-sm text-destructive">
            {state.fieldErrors.name[0]}
          </p>
        ) : null}
      </div>

      {state && !state.ok && !state.fieldErrors ? (
        <p role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
      ) : null}

      <Button type="submit" disabled={isPending}>
        {isPending ? "Creating..." : "Create project"}
      </Button>
    </form>
  );
}
```

---

## 6. Route Handlers (`src/app/api/**/route.ts`)

Use Route Handlers **ONLY** for:
- Health/readiness probes (`/api/health`)
- External webhooks (Stripe, GitHub, Resend — always verify HMAC signatures!)
- OAuth / SSO callbacks
- Streaming binary downloads / exports or public REST APIs consumed by third-party clients

**NEVER** create `/api/get-projects` just for a Server Component to `fetch()` its own Next.js server — call the DAL directly.

### Production Health Endpoint (`src/app/api/health/route.ts`)
```ts
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      timestamp: new Date().toISOString(),
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
```

---

## 7. Security Non-Negotiables Checklist

- [ ] `import "server-only"` at the top of every file in `src/server/`.
- [ ] All env vars validated in `src/env.ts`; zero secrets prefixed with `NEXT_PUBLIC_`.
- [ ] Every DAL query and Server Action checks both **authentication** (who are you?) and **authorization** (do you own/belong to this resource?).
- [ ] All Server Action and Route Handler inputs validated with Zod before touching DB/services.
- [ ] Security headers configured in `next.config.ts` and `poweredByHeader: false`.
- [ ] Webhook routes verify raw-body cryptographic signatures (`await request.text()`) before parsing JSON.
- [ ] Never pass unvalidated `redirect` URLs from query strings (`next` param must be validated as a relative path starting with `/` and not `//` to prevent open-redirect attacks).
- [ ] Never render unsanitized HTML (`dangerouslySetInnerHTML`); sanitize explicitly with DOMPurify if rich HTML is unavoidable.
