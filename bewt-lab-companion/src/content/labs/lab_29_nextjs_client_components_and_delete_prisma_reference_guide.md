# Lab 29: Client Components & Delete Operation with Prisma ORM — Student Reference Guide

> **How to use this guide:** This document explains when and how to use **Client Components** (`"use client"`) for interactive UIs (like calculators and keyboard-driven grid games) and how to combine them with **Server Actions + Prisma ORM** to delete database records cleanly. Study the generic patterns below to solve **Lab 29** independently.

---

## 🎯 Learning Objectives

By the end of this lab, you should be able to:

* Distinguish between **Server Components** (default) and **Client Components** (`"use client"`).
* Build interactive state-driven interfaces using `useState` and event handlers (`onClick`).
* Manage timers and keyboard listeners cleanly inside `useEffect` (`setInterval`, `keydown`, cleanup functions) for 2D grid games.
* Implement a **Delete** operation using **Prisma ORM** (`prisma.model.delete()`) and refresh the UI automatically with `revalidatePath()`.

---

## 💡 Real-Life Analogy: Printed Newspaper vs. Interactive Touchscreen

* **Server Components (Default) = A Printed Newspaper:** Generated once on the server and shipped to the browser—super fast to load, great for reading database lists, and keeps DB secrets hidden, *but* you can't click buttons to change local state or listen to arrow keys.
* **Client Components (`"use client"`) = A Touchscreen Kiosk:** Runs React inside the browser so you can track live state (`useState`), animate game ticks (`useEffect`), and react instantly to clicks and keyboard presses (`onKeyDown`).

---

## 🗺️ Visual Diagram: Server vs. Client Boundary & Delete Flow

```text
  [ Server Component (app/articles/page.tsx) ]
    1. Fetches rows via Prisma: prisma.article.findMany()
    2. Passes row ID to Client Component: <DeleteBtn id={row.ArticleID} />
            │
            ▼
  [ Client Component ("use client") ]
    3. User clicks "Delete" ──► Calls Server Action: deleteArticle(id)
            │
            ▼
  [ Server Action (app/actions.ts - "use server") ]
    4. Runs prisma.article.delete({ where: { ArticleID: id } })
    5. Calls revalidatePath("/articles") ──► UI updates immediately!
```

---

## 📚 Concept Breakdown & Syntax Patterns

### 1. Server Components vs. Client Components

| Feature | Server Component (Default) | Client Component (`"use client"` at line 1) |
| :--- | :--- | :--- |
| **Where it runs** | Node.js server only | Pre-rendered + hydrated in Browser |
| **Can use `useState` / `useEffect`?** | No | **Yes** |
| **Can attach `onClick` / `onKeyDown`?** | No | **Yes** |
| **Can query Prisma / DB directly?** | **Yes** | No (must call a Server Action or API route) |

```tsx
// src/components/ClickCounter.tsx
"use client"; // MUST be the very first line!
import { useState } from "react";

export default function ClickCounter() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>Clicks: {count}</p>
      <button onClick={() => setCount((c) => c + 1)}>Increment</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </div>
  );
}
```

---

### 2. State-Driven Interactive Logic (Calculator Pattern)

When building interactive tools like a calculator:
1. Keep `display` (and optionally `firstOperand`, `operator`) in `useState`.
2. Reuse a single button-click handler instead of duplicating `onClick` logic for digits `0–9`!
3. Compute results with a clean `switch (operator)` (`+`, `-`, `*`, `/`)—avoid `eval()`, and guard against dividing by `0`.

```tsx
// Example helper showing safe arithmetic without eval()
function compute(a: number, b: number, op: string): number | string {
  switch (op) {
    case "+": return a + b;
    case "-": return a - b;
    case "*": return a * b;
    case "/": return b === 0 ? "Error" : a / b;
    default: return b;
  }
}
```

---

### 3. Keyboard & Game-Loop Pattern (`useEffect` + `setInterval`)

Grid-based games (like Snake) rely on three Client Component building blocks:
1. **Coordinates State:** Store positions as `{ x, y }` objects (e.g., an array of cells `[{ x: 5, y: 5 }]` on a `15 x 15` grid) and a `direction` (`{ dx: 1, dy: 0 }`).
2. **Keyboard Listener (`useEffect`):** Attach `window.addEventListener("keydown", handleKey)` for `ArrowUp`, `ArrowDown`, `ArrowLeft`, `ArrowRight`, and always remove it in the `return () => ...` cleanup!
3. **Game Tick (`setInterval`):** Advance the head by `(head.x + dx, head.y + dy)` every ~`150ms`, check boundary/self collisions (`gameOver`), and check if the head reached the food cell (grow instead of popping the tail!).

```tsx
// Generic keyboard + timer loop skeleton inside a "use client" component
useEffect(() => {
  const handleKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowUp") setDir({ dx: 0, dy: -1 });
    if (e.key === "ArrowDown") setDir({ dx: 0, dy: 1 });
    if (e.key === "ArrowLeft") setDir({ dx: -1, dy: 0 });
    if (e.key === "ArrowRight") setDir({ dx: 1, dy: 0 });
  };
  window.addEventListener("keydown", handleKey);
  return () => window.removeEventListener("keydown", handleKey); // Cleanup!
}, []);
```

---

### 4. Deleting Records with Prisma ORM + Server Action

Keep Prisma inside a `"use server"` file (`actions.ts`), call `prisma.model.delete(...)`, and run `revalidatePath(...)` so the Server Component refreshes automatically without a manual page reload!

```typescript
// src/app/actions.ts
"use server";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function deleteArticle(articleId: number) {
  await prisma.article.delete({
    where: { ArticleID: articleId },
  });
  revalidatePath("/articles");
}
```

```tsx
// src/components/DeleteButton.tsx
"use client";
import { deleteArticle } from "@/app/actions";

export default function DeleteButton({ id }: { id: number }) {
  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this record?")) {
      await deleteArticle(id);
    }
  };

  return <button onClick={handleDelete}>Delete</button>;
}
```

> **Foreign Key Reminder:** In Prisma/MySQL, if you try to delete a `User` who still owns `Task` rows without `onDelete: Cascade` in `schema.prisma`, MySQL throws a foreign-key constraint error (`P2003`). Either add `onDelete: Cascade` on the `@relation` or delete child tasks first!

---

## 📝 Lab 29 Tasks Checklist & Hints

| # | Type | Practical Task | Key Concept / Hint to Apply |
| :--- | :--- | :--- | :--- |
| **1** | **A** | Write a Next.js app to create a **Client Component**. | Add `"use client"` at line 1 of a component using `useState` and `onClick`, and render it inside `page.tsx` (`Section 1`). |
| **2** | **A** | Create a **basic Calculator** using a Client Component. | Map an array of digit/operator buttons, track expression/operand state with `useState`, and evaluate safely with `switch` (`Section 2`). |
| **3** | **B** | Create a **basic Snake Game** using Next.js's Client Component. | Render a CSS Grid (`15x15` or `20x20`), store `snake` segments, `food`, `direction`, and `score` in `useState`, and drive movement with `useEffect` + `setInterval` + `keydown` (`Section 3`). |
| **4** | **A** | Perform a **Delete operation** using Prisma ORM on a table from Lab 27. | Write a `"use server"` action calling `prisma.task.delete({ where: { TaskID: id } })` (or `user.delete`), call `revalidatePath()`, and wire it to a Client Component Delete button (`Section 4`). |

---

## 🧠 Self-Check Questions (Before Viva)

1. What error do you get if you use `useState` inside a file without `"use client"` at the top?
2. Why is returning a cleanup function (`clearInterval`, `removeEventListener`) inside `useEffect` critical in games?
3. Why do we call `revalidatePath("/tasks")` right after `prisma.task.delete(...)`?
4. Why does deleting a parent `User` record fail if child `Task` records still reference that `UserID` without `onDelete: Cascade`?
