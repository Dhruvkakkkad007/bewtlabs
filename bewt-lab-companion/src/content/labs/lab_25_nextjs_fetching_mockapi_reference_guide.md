# Lab 25: Fetching Data from MockAPI in Next.js — Student Reference Guide

> **How to use this guide:** This document explains how to fetch external REST API data from **MockAPI.io** inside Next.js **Server Components**, build `getAll` list pages and `getByID` detail pages with `<Link>` navigation, and scale cleanly across **3 to 10+ APIs** without repeating boilerplate code.

---

## 🎯 Learning Objectives

By the end of this lab, you should be able to:

* Create mock REST endpoints using **MockAPI.io** (`getAll` and `getByID`).
* Fetch JSON data directly inside `async` Next.js **Server Components** using `fetch()`.
* Build a Master–Detail UI: a list page (`getAll`) linking to a dynamic detail page (`getByID`).
* Scale cleanly to **3 or 10+ different APIs** using a reusable fetch helper and dynamic routing.

---

## 💡 Real-Life Analogy: Catalog Index vs. Detailed Spec Sheet

Think of **Master–Detail API Fetching** like browsing an online store:

* **`getAll` (`GET /resource`) = The Catalog Grid:** Fetches the full list of items and displays summary cards (name, thumbnail, *"View Details"* button).
* **`getByID` (`GET /resource/:id`) = The Product Detail Page:** Clicking *"View Details"* navigates to `/resource/5`, fetching full details for just that single ID!
* **Reusable Fetch Helper = A Universal Delivery Courier:** Instead of hiring 10 separate couriers for 10 APIs, you write **one** generic `fetchApi()` function that works for any endpoint!

---

## 🗺️ Visual Diagram: Master–Detail Data Flow

```text
  [ MockAPI.io Server ]
   ├── GET /api/v1/books       ──► app/books/page.tsx      (List + <Link href="/books/3">)
   └── GET /api/v1/books/3     ──► app/books/[id]/page.tsx (Single Book Detail View)
```

---

## 📚 Concept Breakdown & Syntax Patterns

### 1. Fetching Data in a Server Component (`getAll`)

In the Next.js App Router, page components are **Server Components** by default—so you can mark them `async` and `await fetch(...)` directly without needing `useEffect` or `useState`!

```tsx
// app/books/page.tsx
import Link from "next/link";

interface Book {
  id: string;
  title: string;
  author: string;
}

const API_BASE = "https://YOUR_PROJECT_ID.mockapi.io/api/v1";

export default async function BooksListPage() {
  const res = await fetch(`${API_BASE}/books`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch books");

  const books: Book[] = await res.json();

  return (
    <main className="p-4">
      <h1>All Books</h1>
      <ul>
        {books.map((book) => (
          <li key={book.id}>
            {book.title} — <Link href={`/books/${book.id}`}>View Details</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
```

> **Why `{ cache: "no-store" }`?** It tells Next.js to fetch fresh data from MockAPI on every request instead of serving a stale cached response.

---

### 2. Fetching a Single Record (`getByID`) with Navigation

Create a dynamic `[id]` folder ([Lab 22](./lab_22_nextjs_route_groups_and_dynamic_routes_reference_guide.md)) to fetch and display one record, plus a `<Link>` back to the list:

```tsx
// app/books/[id]/page.tsx
import Link from "next/link";

interface Book {
  id: string;
  title: string;
  author: string;
  publishedYear: number;
}

const API_BASE = "https://YOUR_PROJECT_ID.mockapi.io/api/v1";

export default async function BookDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const res = await fetch(`${API_BASE}/books/${id}`, { cache: "no-store" });

  if (!res.ok) {
    return (
      <div>
        <h2>Record not found</h2>
        <Link href="/books">Back to List</Link>
      </div>
    );
  }

  const book: Book = await res.json();

  return (
    <main className="p-4">
      <h1>{book.title}</h1>
      <p>Author: {book.author}</p>
      <p>Year: {book.publishedYear}</p>
      <Link href="/books">← Back to Books</Link>
    </main>
  );
}
```

---

### 3. Scaling Cleanly to 3 or 10+ Different APIs (DRY Pattern)

Don't copy-paste the same `fetch` + error-check code 10 times! Put a **shared helper** in `src/lib/api.ts`:

```typescript
// src/lib/api.ts
const BASE_URL = "https://YOUR_PROJECT_ID.mockapi.io/api/v1";

export async function fetchFromMockApi<T>(endpoint: string): Promise<T> {
  const res = await fetch(`${BASE_URL}/${endpoint}`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`API error (${res.status}) on /${endpoint}`);
  }
  return res.json();
}
```

**Pro Tip for 10 APIs:** You can either:
1. Create 10 clean routes calling `fetchFromMockApi<MyType[]>("users")`, `fetchFromMockApi<MyType[]>("products")`, etc., **OR**
2. Use a **dynamic resource route** `app/explore/[resource]/page.tsx` and `app/explore/[resource]/[id]/page.tsx` backed by an allowed list of 10 resource names (`["users", "products", "orders", ...]`), rendering any resource's fields dynamically with `Object.entries(item)`!

> **MockAPI Limit Note:** Free MockAPI accounts limit how many resources fit in a single MockAPI project (usually 2 resources per free project). You can simply create multiple MockAPI projects (or store a mapping `{ resourceName: "https://proj1.mockapi.io/api/v1/..." }`) inside `src/lib/api.ts`!

---

## 📝 Lab 25 Tasks Checklist & Hints

| # | Type | Practical Task | Key Concept / Hint to Apply |
| :--- | :--- | :--- | :--- |
| **1** | **A** | Consume a `getAll` API from MockAPI and display the data on a page. | Write an `async` Server Component calling `fetch(url, { cache: "no-store" })` and render items with `.map()` (`Section 1`). |
| **2** | **A** | Consume a `getByID` API from MockAPI and display the data on a page. | Create a `[id]/page.tsx` route, `await params`, and fetch `${url}/${id}` (`Section 2`). |
| **3** | **B** | Consume both `getAll` and `getByID` on **different pages** with navigation between them. | Link each list item using `<Link href={`/resource/${item.id}`}>` and add a Back `<Link>` on the detail page (`Sections 1 & 2`). |
| **4** | **B** | Consume `getAll` and `getByID` for at least **3 different APIs**. | Extract a shared `fetchFromMockApi()` helper in `lib/api.ts` and add navbar links for all 3 resources (`Section 3`). |
| **5** | **C** | Consume `getAll` and `getByID` for at least **10 different APIs**. | Map all 10 endpoint URLs in a config object inside `lib/api.ts` (combine multiple MockAPI projects if on the free tier) and drive navigation from that list (`Section 3`). |

---

## 🧠 Self-Check Questions (Before Viva)

1. Why can we use `await fetch(...)` directly inside a Next.js Server Component without `useEffect`?
2. What does `{ cache: "no-store" }` do in `fetch()`, and when should you use it?
3. Why is adding `key={item.id}` mandatory when rendering lists with `.map()` in React?
4. How does a shared `fetchFromMockApi()` helper or config map make supporting 10 APIs easier to maintain?
