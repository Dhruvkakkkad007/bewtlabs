# Lab 28: Server Actions & Form Validation in Next.js — Student Reference Guide

> **How to use this guide:** This document introduces **Next.js Server Actions** (`"use server"`), explaining how forms submit data directly to secure server functions without writing manual `/api/...` routes, how to organize actions in a separate file, and how to validate inputs cleanly. Study the generic `Feedback` form examples below to solve **Lab 28** independently.

---

## 🎯 Learning Objectives

By the end of this lab, you should be able to:

* Explain what a **Server Action** (`"use server"`) is and how it simplifies form submissions.
* Create an inline Server Action inside a Server Component to inspect and print `FormData`.
* Move Server Actions into a dedicated module (`app/actions.ts`) and import them into components.
* Validate incoming `FormData` fields and return structured validation feedback to the UI.

---

## 💡 Real-Life Analogy: Ordering Through a Courier vs. Direct Intercom

* **Traditional REST API Flow:** Your browser form writes an order letter (`onSubmit` + `fetch("/api/submit", { method: "POST" })`), sends it to a Route Handler, parses JSON, and handles response states manually.
* **Server Actions (`"use server"`):** Your `<form action={submitOrder}>` connects via a **direct intercom** straight to a secure server function! Next.js automatically creates the hidden POST endpoint, packages `FormData`, runs your function on the server, and refreshes page data (`revalidatePath`).

---

## 🗺️ Visual Diagram: Inline vs. Separate-File Server Action

```text
  Option A: Inline (Server Component only)       Option B: Separate File (Reusable anywhere!)
  ────────────────────────────────────────       ────────────────────────────────────────────
  app/feedback/page.tsx                          app/actions.ts ("use server" at line 1!)
   └── async function logForm(fd: FormData) {     └── export async function saveFeedback(...)
         "use server";                                    ▲
         console.log(fd.get("msg"));                      │ imported by Server OR Client Component!
       }                                         app/feedback/FeedbackForm.tsx ("use client")
```

---

## 📚 Concept Breakdown & Syntax Patterns

### 1. Basic Inline Server Action (Printing `FormData`)

Inside a **Server Component**, place `"use server";` as the **first line** of an `async` function and pass it directly to `<form action={...}>`. Notice how every `<input>` needs a **`name`** attribute so `formData.get("name")` can read it!

```tsx
// app/feedback/page.tsx (Server Component)
export default function FeedbackPage() {
  async function printFeedback(formData: FormData) {
    "use server";

    const sender = formData.get("senderName");
    const message = formData.get("message");

    // Prints in the VS Code / Node.js TERMINAL (not browser console!)
    console.log("Form Received ->", { sender, message });
  }

  return (
    <main className="p-4">
      <h1>Send Feedback</h1>
      <form action={printFeedback}>
        <input type="text" name="senderName" placeholder="Your name" />
        <textarea name="message" placeholder="Your message" />
        <button type="submit">Submit</button>
      </form>
    </main>
  );
}
```

> **Where does `console.log()` appear?** Because Server Actions execute on the **Node.js server**, `console.log()` appears in your **terminal**, *not* in the browser's DevTools console!

---

### 2. Server Action in a Separate File (`actions.ts`)

Client Components (`"use client"`) are **not allowed** to declare inline `"use server"` functions. Putting `"use server";` at the very top of a separate file (`src/app/actions.ts`) exports server functions that **any** component can import!

```typescript
// src/app/actions.ts
"use server";

export async function submitContact(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const topic = String(formData.get("topic") ?? "").trim();

  console.log("Separate Action Received:", { email, topic });
}
```

```tsx
// src/app/contact-demo/page.tsx
import { submitContact } from "@/app/actions";

export default function ContactDemoPage() {
  return (
    <form action={submitContact}>
      <input type="email" name="email" placeholder="Email" />
      <input type="text" name="topic" placeholder="Topic" />
      <button type="submit">Send</button>
    </form>
  );
}
```

---

### 3. Validating Form Data & Showing Errors in UI (`useActionState`)

Never trust raw form inputs! Validate fields on the server (using clean `if` checks or a library like `zod`), and pair your Server Action with React's **`useActionState`** hook in a Client Component to show error or success messages right below the form.

```typescript
// src/app/actions.ts
"use server";

export interface FormState {
  error?: string;
  success?: string;
}

export async function validateEnrollment(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const fullName = String(formData.get("fullName") ?? "").trim();
  const age = Number(formData.get("age"));

  if (fullName.length < 3) {
    return { error: "Name must be at least 3 characters long." };
  }
  if (isNaN(age) || age < 16 || age > 100) {
    return { error: "Please enter a valid age between 16 and 100." };
  }

  console.log("Validated Enrollment:", { fullName, age });
  return { success: `Enrollment saved for ${fullName}!` };
}
```

```tsx
// src/app/enroll/EnrollForm.tsx
"use client";
import { useActionState } from "react";
import { validateEnrollment, type FormState } from "@/app/actions";

const initialState: FormState = {};

export default function EnrollForm() {
  const [state, formAction, isPending] = useActionState(validateEnrollment, initialState);

  return (
    <form action={formAction}>
      <input type="text" name="fullName" placeholder="Full Name" />
      <input type="number" name="age" placeholder="Age" />
      <button type="submit" disabled={isPending}>
        {isPending ? "Validating..." : "Submit"}
      </button>

      {state.error && <p style={{ color: "red" }}>{state.error}</p>}
      {state.success && <p style={{ color: "green" }}>{state.success}</p>}
    </form>
  );
}
```

---

## 📝 Lab 28 Tasks Checklist & Hints

| # | Type | Practical Task | Key Concept / Hint to Apply |
| :--- | :--- | :--- | :--- |
| **1** | **A** | Write a Next.js app demonstrating a **Server Action**. | Add `"use server"` inside an `async` function and bind it via `<form action={myAction}>` (`Section 1`). |
| **2** | **A** | Create a Server Action to **print the form data**. | Give every input a `name` attribute, read values with `formData.get("field")`, and inspect your **terminal** output (`Section 1`). |
| **3** | **B** | Create a Server Action in a **separate file** and use it in your component. | Create `app/actions.ts` with `"use server"` at line 1, export the async function, and import it into your page/form (`Section 2`). |
| **4** | **C** | Create a Server Action and **validate the form data**. | Trim/check field formats, lengths, or numeric ranges (or use Zod), and return error/success feedback using `useActionState` (`Section 3`). |

---

## 🧠 Self-Check Questions (Before Viva)

1. Why must every Server Action function be declared `async`?
2. Why does `console.log(formData.get("name"))` inside a Server Action print in the **VS Code terminal** instead of Chrome DevTools?
3. What happens if an `<input>` inside a `<form action={myAction}>` is missing the `name` attribute?
4. Why can't you define an inline `"use server"` function directly inside a `"use client"` component?
