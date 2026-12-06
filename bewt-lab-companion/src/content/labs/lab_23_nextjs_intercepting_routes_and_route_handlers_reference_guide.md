# Lab 23: Intercepting Routes & Route Handlers in Next.js — Student Reference Guide

> **How to use this guide:** This document explains two core App Router capabilities: **Intercepting Routes** (showing a preview/modal during in-app navigation while keeping a full page on refresh) and **Route Handlers** (`route.ts`—Next.js's built-in backend REST API endpoints). Study the generic patterns below to solve **Lab 23** independently.

---

## 🎯 Learning Objectives

By the end of this lab, you should be able to:

* Explain how **Intercepting Routes** behave differently on **soft navigation** (`<Link>`) vs. **hard navigation** (browser refresh / direct URL).
* Use intercepting folder prefixes (`(.)`, `(..)`, `(...)`) accurately.
* Create backend API endpoints inside Next.js using **`route.ts` Route Handlers**.
* Implement full array-based REST CRUD (`GET`, `POST`, `PUT`/`PATCH`, `DELETE`) using `NextRequest` and `NextResponse`.

---

## 💡 Real-Life Analogy: Instagram Photo Pop-up & Built-In Kitchen

1. **Intercepting Routes = Instagram's Photo Modal:**
   * When you **click** a photo inside your feed (**soft navigation** via `<Link>`), Instagram *intercepts* the route and pops open a quick modal overlay without leaving your feed.
   * When you **refresh the page** or share that exact URL (**hard navigation**), Instagram opens the full dedicated photo page!
2. **Route Handlers (`route.ts`) = In-House API Counter:** Instead of building a separate Express server just for simple endpoints, Next.js lets you drop a `route.ts` file inside `app/api/...` to serve JSON directly.

---

## 🗺️ Visual Diagram: Soft vs. Hard Navigation (Intercepting Routes)

```text
  app/
  ├── feed/
  │   ├── page.tsx                  ──► Links to "/photo/1" via <Link>
  │   └── (..)photo/[id]/page.tsx   ◄── INTERCEPTED! Shows Modal on <Link> click
  └── photo/[id]/
      └── page.tsx                  ◄── FULL PAGE! Shown on browser Refresh / direct URL
```

### Intercepting Segment Conventions
| Prefix | Matches Route Relative To |
| :--- | :--- |
| **`(.)`** | Same directory level |
| **`(..)`** | One directory level above |
| **`(..)(..)`** | Two directory levels above |
| **`(...)`** | Root `app/` directory |

---

## 📚 Concept Breakdown & Syntax Patterns

### 1. Intercepting Routes Example

Place an intercepted route inside `(..)photo/[id]/page.tsx` when navigating from `app/feed/page.tsx` to `/photo/1`:

```tsx
// app/feed/page.tsx
import Link from "next/link";

export default function FeedPage() {
  return (
    <div>
      <h1>Feed</h1>
      <Link href="/photo/1">Open Photo #1 (Intercepted)</Link>
    </div>
  );
}
```

```tsx
// app/feed/(..)photo/[id]/page.tsx  (Runs on <Link> click from /feed)
export default async function InterceptedPhoto({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <div style={{ border: "2px solid blue", padding: "1.5rem", background: "#eef2ff" }}>
      <h2>Modal Preview: Photo #{id}</h2>
      <p>Refresh the browser (F5) to see the full standalone page!</p>
    </div>
  );
}
```

```tsx
// app/photo/[id]/page.tsx  (Runs on direct visit or F5 refresh)
export default async function FullPhotoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <main style={{ padding: "2rem" }}>
      <h1>Full Standalone Photo Page #{id}</h1>
    </main>
  );
}
```

> **Note:** Remember you cannot place both a `page.tsx` and a `route.ts` inside the **exact same** folder—keep API endpoints inside `app/api/...`!

---

### 2. Route Handlers (`app/api/.../route.ts`) & Array CRUD

Inside `route.ts`, export named `async` functions matching HTTP methods (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`). Always return `NextResponse.json(data, { status })`.

```typescript
// app/api/notes/route.ts  (Handles GET /api/notes & POST /api/notes)
import { NextRequest, NextResponse } from "next/server";

// Shared in-memory array (keep in a separate lib/data.ts if shared with [id]/route.ts)
export const notes = [
  { id: 1, title: "Setup Next.js" },
  { id: 2, title: "Learn Route Handlers" },
];

export async function GET() {
  return NextResponse.json(notes);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const newNote = { id: Date.now(), title: body.title };
  notes.push(newNote);
  return NextResponse.json(newNote, { status: 201 });
}
```

For single-item operations (`GET`, `PUT`/`PATCH`, `DELETE`), create `app/api/notes/[id]/route.ts`:

```typescript
// app/api/notes/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { notes } from "../route";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const note = notes.find((n) => n.id === Number(id));
  if (!note) return NextResponse.json({ message: "Not found" }, { status: 404 });
  return NextResponse.json(note);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const index = notes.findIndex((n) => n.id === Number(id));
  if (index === -1) return NextResponse.json({ message: "Not found" }, { status: 404 });

  notes[index] = { ...notes[index], ...body };
  return NextResponse.json(notes[index]);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const index = notes.findIndex((n) => n.id === Number(id));
  if (index === -1) return NextResponse.json({ message: "Not found" }, { status: 404 });

  const [removed] = notes.splice(index, 1);
  return NextResponse.json({ message: "Deleted", removed });
}
```

> **Tip:** In Next.js 15+, Next.js builds expect `route.ts` to export only HTTP handlers (not arbitrary arrays)—so if `npm run build` complains about exporting `notes` from `route.ts`, move `notes` into `src/lib/notesData.ts` and import it in both `route.ts` files!

---

## 📝 Lab 23 Tasks Checklist & Hints

| # | Type | Practical Task | Key Concept / Hint to Apply |
| :--- | :--- | :--- | :--- |
| **1** | **A** | Demonstrate the use of **Intercepting Routes**. | Create a source page with `<Link>` and an intercepted `(.)` or `(..)` folder; test clicking the link vs. refreshing the browser (`Section 1`). |
| **2** | **A** | Demonstrate the use of a **Route Handler**. | Create `app/api/hello/route.ts` exporting `GET()` returning `NextResponse.json({ message: "..." })` (`Section 2`). |
| **3** | **B** | Create a REST API to perform **CRUD operations on an array** using Route Handlers. | Store your array in `lib/data.ts`, implement `GET`/`POST` in `app/api/<resource>/route.ts` and `GET`/`PUT`/`DELETE` in `app/api/<resource>/[id]/route.ts`, and test with Postman (`Section 2`). |

---

## 🧠 Self-Check Questions (Before Viva)

1. Why does clicking a `<Link>` trigger the `(.)` / `(..)` intercepted route while refreshing the same URL loads the normal `page.tsx`?
2. What is the difference between `(.)folder` and `(..)folder`?
3. Why can't `page.tsx` and `route.ts` live inside the exact same folder?
4. How do you read the JSON request body inside a `POST` Route Handler in Next.js?
