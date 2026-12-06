# Lab 22: Route Groups & Dynamic Routes in Next.js — Student Reference Guide

> **How to use this guide:** This document explains two powerful Next.js App Router features: **Route Groups** (`(folder)`) for organizing layouts without changing URLs, and **Dynamic Routes** (`[param]`) for handling variable URL parameters. Study the generic examples below to build **Lab 22** independently.

---

## 🎯 Learning Objectives

By the end of this lab, you should be able to:

* Organize routes cleanly using **Route Groups** (`(groupName)`) without adding the folder name to the URL.
* Apply **different layouts** (`layout.tsx`) to each Route Group.
* Capture single and multiple URL segments using **Dynamic Routes** (`[id]`, `[start]/[end]`).
* Read `params` properly in Next.js Server Components and perform numeric/range logic.

---

## 💡 Real-Life Analogy: Backstage Folders & Variable Name Tags

* **Route Groups `(folder)` = Secret Department Folders:** Inside a company, you organize files into `(HR)` and `(Sales)` drawers so each gets a different header stamp (`layout.tsx`), **but** customers don't see `(HR)` in the public website address (`/login` instead of `/hr/login`).
* **Dynamic Routes `[slug]` = Fill-in-the-Blank Ticket:** Instead of creating 1,000 folders (`product/1`, `product/2`, ...), you create **one** folder `product/[code]/page.tsx` that catches any value in that slot!

---

## 🗺️ Visual Diagram: Route Groups vs. Dynamic Routes

```text
  app/
  ├── (portal)/                     ◄── Parentheses = HIDDEN from URL!
  │   ├── layout.tsx                ◄── Custom Layout A (e.g., Portal Sidebar)
  │   └── dashboard/page.tsx        ──► URL: /dashboard
  ├── (account)/
  │   ├── layout.tsx                ◄── Custom Layout B (e.g., Centered Card)
  │   └── signin/page.tsx           ──► URL: /signin
  └── items/
      └── [code]/page.tsx           ◄── Brackets = DYNAMIC URL parameter!
                                      URL: /items/A102  (params.code === "A102")
```

---

## 📚 Concept Breakdown & Syntax Patterns

### 1. Route Groups (`(groupName)`) & Per-Group Layouts

Wrap a folder name in parentheses `(groupName)` to group routes logically and attach an independent `layout.tsx` to just that group.

* **Important Layout Tip:** If you keep the root `app/layout.tsx` (which holds `<html>` and `<body>`), each group's `layout.tsx` (e.g., `app/(portal)/layout.tsx`) only returns its wrapper UI (`<div>`, `<nav>`, `{children}`)—do **not** repeat `<html>` and `<body>` inside nested layouts!

```tsx
// app/(portal)/layout.tsx  -> Applied ONLY to routes inside (portal)
import type { ReactNode } from "react";

export default function PortalLayout({ children }: { children: ReactNode }) {
  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <aside style={{ width: "220px", background: "#1e293b", color: "#fff", padding: "1rem" }}>
        <h3>Portal Menu</h3>
      </aside>
      <main style={{ flex: 1, padding: "1.5rem" }}>{children}</main>
    </div>
  );
}
```

```tsx
// app/(account)/layout.tsx -> Applied ONLY to routes inside (account)
import type { ReactNode } from "react";

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#f1f5f9" }}>
      <div style={{ padding: "2rem", background: "#fff", borderRadius: "10px" }}>
        {children}
      </div>
    </div>
  );
}
```

---

### 2. Dynamic Routes (`[param]`) & Multi-Segment Params

Create folders with square brackets `[paramName]`. Note that in modern Next.js (v15+), `params` in Server Components is a **Promise**, so mark your component `async` and `await params`:

```tsx
// app/item/[code]/page.tsx -> Matches /item/BK101
export default async function ItemDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;

  return <h1>Viewing Item Code: {code}</h1>;
}
```

#### Multiple Dynamic Segments (`[from]/[to]`) & Pagination Index Math

Nested bracket folders capture multiple parameters at once (remember `params` values are **strings**, so convert them with `Number()`):

```tsx
// app/evens/[from]/[to]/page.tsx -> Matches /evens/2/10
export default async function EvenRangePage({
  params,
}: {
  params: Promise<{ from: string; to: string }>;
}) {
  const { from, to } = await params;
  const start = Number(from);
  const end = Number(to);

  const evens: number[] = [];
  for (let i = start; i <= end; i++) {
    if (i % 2 === 0) evens.push(i);
  }

  return (
    <div>
      <h2>Even numbers from {start} to {end}</h2>
      <p>{evens.join(", ")}</p>
    </div>
  );
}
```

#### Pagination Start & End Index Pattern (Generic 5-per-page Example)
* For **1-based record numbers** (`1–5`, `6–10`):
  `startIndex = (page - 1) * 5 + 1`, `endIndex = page * 5`
* For **0-based array indices** (`0–4`, `5–9`):
  `startIndex = (page - 1) * 5`, `endIndex = page * 5 - 1` (or `slice` end `page * 5`)

*(In Lab 22 Task 2C, adjust the multiplier to `10` records per page!)*

---

## 📝 Lab 22 Tasks Checklist & Hints

| # | Type | Practical Task | Key Concept / Hint to Apply |
| :--- | :--- | :--- | :--- |
| **1** | **A, C** | Create `auth` & `admin` route groups (**A**), then `auth`, `admin`, `client` route groups each with a **different layout** (**C**). | Create `app/(auth)/`, `app/(admin)/`, `app/(client)/`, add a distinct `layout.tsx` and sample `page.tsx` inside each, and verify the group name does *not* appear in the URL (`Section 1`). |
| **2a** | **A** | Dynamic route with `id` parameter and print the `id`. | Create `app/student/[id]/page.tsx` (or `app/user/[id]/page.tsx`), `await params`, and render `{id}` (`Section 2`). |
| **2b** | **A** | Dynamic route with `start` and `end` parameters and print prime numbers between them. | Create `app/primes/[start]/[end]/page.tsx`, convert both to `Number()`, loop `start..end`, and filter with an `isPrime(n)` helper (`Section 2`). |
| **2c** | **C** | Dynamic route with `pageNo` parameter and print start & end index assuming **10 records per page**. | Create `app/records/[pageNo]/page.tsx`, convert `pageNo` with `Number()`, and compute `start` and `end` using `10` per page (`Section 2`). |

---

## 🧠 Self-Check Questions (Before Viva)

1. If a page lives at `app/(admin)/users/page.tsx`, what is its URL in the browser?
2. What happens if two different route groups contain the exact same URL path (e.g., `(admin)/dashboard/page.tsx` and `(client)/dashboard/page.tsx`)?
3. Why must we convert `params.start` and `params.end` using `Number()` before using them in a `for` loop?
4. Using **10 records per page**, what are the start and end record numbers for `pageNo = 4`?
