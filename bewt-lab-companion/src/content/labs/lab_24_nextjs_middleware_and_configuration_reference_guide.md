# Lab 24: Middleware & Next.js Configuration — Student Reference Guide

> **How to use this guide:** This document explains **Next.js Middleware** (`middleware.ts`)—code that runs *before* a request reaches any page or API route—and **`next.config.ts`** configuration options. Study the generic query-injection, auth-guard, and token-refresh patterns below to build **Lab 24** independently.

---

## 🎯 Learning Objectives

By the end of this lab, you should be able to:

* Create `middleware.ts` and control which URLs it runs on using `config.matcher`.
* Inspect and modify URL query parameters automatically using `NextResponse.redirect()` or `NextResponse.rewrite()`.
* Protect private pages by checking authentication tokens in cookies/headers and redirecting unauthenticated requests to `/login`.
* Refresh an expired token inside middleware and attach the updated cookie to `NextResponse`.
* Configure project-wide Next.js settings inside `next.config.ts` (`images`, `redirects`, `rewrites`, `basePath`).

---

## 💡 Real-Life Analogy: Building Gatekeeper + Control Panel

* **Next.js Middleware (`middleware.ts`) = The Main Entry Gatekeeper:** Before a visitor enters *any* room (`/dashboard`, `/items`), the gatekeeper checks:
  1. *"Did you forget your default badge/query parameter?"* → Adds a default parameter automatically.
  2. *"Do you have a valid entry token?"* → Sends you to `/login` if missing.
  3. *"Did your pass expire?"* → Renews it seamlessly if eligible before letting you inside (`NextResponse.next()`).
* **`next.config.ts` = The Building's Master Control Panel:** Global switches controlling allowed external image servers, permanent URL shortcuts, and compiler rules.

---

## 🗺️ Visual Diagram: Next.js Middleware Execution Flow

```text
  Incoming Request (/dashboard?...)
          │
          ▼
  [ middleware.ts ] (Matches config.matcher?)
          ├── Missing query param? ──► Clone URL, set default param ──► NextResponse.redirect()
          ├── Missing token?       ──► Redirect to "/login"          ──► NextResponse.redirect()
          ├── Token expired?       ──► Refresh token & set cookie    ──► NextResponse.next()
          └── Valid!               ──► Pass straight to page.tsx     ──► NextResponse.next()
```

---

## 📚 Concept Breakdown & Syntax Patterns

### 1. Creating `middleware.ts` & Modifying Query Parameters

Place `middleware.ts` at your project root (or inside `src/middleware.ts` if your project uses `src/`).

```typescript
// src/middleware.ts (or middleware.ts at project root)
import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();

  // Example: Ensure /catalog always has a default "limit=10" query parameter
  if (url.pathname.startsWith("/catalog") && !url.searchParams.has("limit")) {
    url.searchParams.set("limit", "10");
    return NextResponse.redirect(url); // Updates browser URL with ?limit=10
  }

  return NextResponse.next();
}

// Restrict middleware to specific routes (avoids running on _next static files!)
export const config = {
  matcher: ["/catalog/:path*", "/dashboard/:path*"],
};
```

> **Caution:** Always define `config.matcher` (or exclude `/_next/static`, `/favicon.ico`, and `/login`)—otherwise middleware runs on every CSS/JS chunk and can cause an infinite redirect loop!

---

### 2. Checking Auth Token & Handling Expired Token Refresh

In middleware, tokens are commonly stored in **cookies** (`request.cookies.get("token")?.value`) so browsers send them automatically on page navigation.

```typescript
// Inside middleware(request: NextRequest)
const token = request.cookies.get("accessToken")?.value;
const refreshToken = request.cookies.get("refreshToken")?.value;

// 1. No token at all -> Redirect to /login
if (!token && !refreshToken) {
  return NextResponse.redirect(new URL("/login", request.url));
}

// 2. Check if token is expired (example helper checking expiry timestamp / JWT payload)
const isExpired = checkIfExpired(token); // Replace with your JWT decode/expiry check

if (isExpired && refreshToken) {
  // Generate or fetch a fresh token (Note: Middleware runs on Edge/Node; keep logic lightweight)
  const freshToken = "new_generated_token_value";

  const response = NextResponse.next();
  response.cookies.set("accessToken", freshToken, {
    httpOnly: true,
    path: "/",
    maxAge: 60 * 15, // 15 minutes
  });
  return response;
}

return NextResponse.next();
```

> **Teaching Tip:** If students use `jsonwebtoken` inside middleware on older Next.js versions (Edge runtime), `jsonwebtoken` fails because Edge doesn't support Node's `crypto` module—recommend `jose` (`decodeJwt` / `jwtVerify`) or checking a simple expiry cookie/JSON payload in lab demos!

---

### 3. Exploring `next.config.ts` (or `next.config.mjs`)

| Config Option | Purpose | Example Use Case |
| :--- | :--- | :--- |
| **`images.remotePatterns`** | Whitelists external domains for `<Image />` | Allowing images from `mockapi.io` or `picsum.photos` |
| **`redirects()`** | Permanently or temporarily redirects old URLs | Sending `/old-home` → `/` |
| **`rewrites()`** | Maps a clean URL to another path silently | Proxying `/backend/:path*` → external API |
| **`reactStrictMode`** | Highlights potential React bugs in dev (`true`) | Double-checking component side effects |
| **`basePath`** | Mounts the entire app under a sub-path | Hosting at `example.com/docs` |

```typescript
// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "picsum.photos" },
    ],
  },
  async redirects() {
    return [
      { source: "/old-about", destination: "/about", permanent: true },
    ];
  },
};

export default nextConfig;
```

---

## 📝 Lab 24 Tasks Checklist & Hints

| # | Type | Practical Task | Key Concept / Hint to Apply |
| :--- | :--- | :--- | :--- |
| **1** | **A** | Create middleware to add `pageNo=0` if the request has no `pageNo` parameter. | Clone `request.nextUrl`, check `!url.searchParams.has("pageNo")`, call `url.searchParams.set("pageNo", "0")`, and return `NextResponse.redirect(url)` (`Section 1`). |
| **2** | **B** | Create middleware to check for a token; if missing, redirect to the login page. | Read `request.cookies.get("token")?.value` (or `headers.get("authorization")`), exclude `/login` in `matcher`, and return `NextResponse.redirect(new URL("/login", request.url))` (`Section 2`). |
| **3** | **C** | Create middleware to issue a new token if the received token is expired. | Inspect token expiry (e.g., using `jose` or an expiry timestamp), generate a new token when expired, and attach it with `response.cookies.set(...)` on `NextResponse.next()` (`Section 2`). |
| **4** | **A** | Explore Next.js configurations. | Test `images.remotePatterns`, `redirects()`, `rewrites()`, or `reactStrictMode` inside `next.config.ts` (remember to restart `npm run dev` after config changes!) (`Section 3`). |

---

## 🧠 Self-Check Questions (Before Viva)

1. Where must `middleware.ts` be placed inside a Next.js project (`src/` vs. non-`src/`), and why is `config.matcher` important?
2. What is the difference between `NextResponse.redirect()` and `NextResponse.rewrite()`?
3. Why can forgetting to exclude `/login` from middleware cause an *"ERR_TOO_MANY_REDIRECTS"* browser error?
4. Why do changes in `next.config.ts` require restarting `npm run dev` while changes in `page.tsx` do not?
