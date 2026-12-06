# Lab 20: Basic Routing, Layouts & Navigation in Next.js — Student Reference Guide

> **How to use this guide:** This document explains Next.js **File-System Routing**, **Shared Layouts**, **Bootstrap integration**, and client-side **`<Link>` navigation**. Study the generic multi-page portal example below to build your **Lab 20** application independently.

---

## 🎯 Learning Objectives

By the end of this lab, you should be able to:

* Create multiple routes using Next.js **App Router** folders (`folderName/page.tsx`).
* Build a shared **Layout** (`app/layout.tsx`) with a consistent Header/Navbar and Footer across all pages.
* Integrate **Bootstrap** CSS into a Next.js project cleanly.
* Navigate smoothly between pages using Next.js's `<Link>` component without full browser reloads.

---

## 💡 Real-Life Analogy: Website Picture Frame & Instant Elevator

* **Shared Layout (`layout.tsx`) = A Picture Frame:** The outer frame (Navbar + Footer) stays fixed on the wall, while the painting inside (`{children}`) swaps out whenever you visit a different route!
* **`<Link href="...">` vs. `<a href="...">`:**
  * A standard HTML `<a>` tag **demolishes and reloads** the entire browser page on every click (slow white flash).
  * Next.js's **`<Link>`** component swaps only the changed page content smoothly in the background (**Client-Side Navigation**) and even prefetches linked pages automatically.

---

## 🗺️ Visual Diagram: File-System Routing in App Router

```text
  src/app/ (or app/)
  ├── layout.tsx          ──► Shared wrapper (Navbar + {children} + Footer)
  ├── page.tsx            ──► Route: http://localhost:3000/
  ├── services/
  │   └── page.tsx        ──► Route: http://localhost:3000/services
  └── team/
      └── page.tsx        ──► Route: http://localhost:3000/team
```

> **Rule to Remember:** Only folders containing a **`page.tsx`** file become publicly accessible URLs!

---

## 📚 Concept Breakdown & Syntax Patterns

### 1. Creating Multiple Pages (`page.tsx` per Route Folder)

Each folder inside `app/` represents a URL segment. Inside each folder, export a default component from `page.tsx`:

```tsx
// app/services/page.tsx -> Accessible at /services
export default function ServicesPage() {
  return (
    <section className="py-4">
      <h1>Our Services</h1>
      <p>Web engineering, API design, and cloud deployment.</p>
    </section>
  );
}
```

```tsx
// app/team/page.tsx -> Accessible at /team
export default function TeamPage() {
  return (
    <section className="py-4">
      <h1>Meet the Team</h1>
      <p>Instructors and teaching assistants supporting your labs.</p>
    </section>
  );
}
```

---

### 2. Navigation with `next/link`

Import `Link` from `"next/link"` whenever linking between internal pages of your Next.js app:

```tsx
import Link from "next/link";

// Use <Link href="/route"> instead of <a href="/route">
<nav>
  <Link href="/">Home</Link>
  <Link href="/services">Services</Link>
  <Link href="/team">Team</Link>
</nav>
```

---

### 3. Integrating Bootstrap & Building a Shared Layout

Install Bootstrap inside your Next.js project:

```bash
npm install bootstrap
```

Import Bootstrap's CSS once at the top of `app/layout.tsx` (note: in React/JSX, always write **`className`** instead of HTML's `class`!):

```tsx
// app/layout.tsx
import "bootstrap/dist/css/bootstrap.min.css";
import Link from "next/link";
import type { ReactNode } from "react";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="d-flex flex-column min-vh-100">
        {/* Shared Bootstrap Navbar */}
        <nav className="navbar navbar-expand-lg navbar-dark bg-dark px-4">
          <Link className="navbar-brand" href="/">MyPortal</Link>
          <div className="navbar-nav gap-3 ms-auto">
            <Link className="nav-link" href="/">Home</Link>
            <Link className="nav-link" href="/services">Services</Link>
            <Link className="nav-link" href="/team">Team</Link>
          </div>
        </nav>

        {/* Active Page Content */}
        <main className="container flex-grow-1 my-4">
          {children}
        </main>

        {/* Shared Footer */}
        <footer className="bg-light text-center py-3 border-top">
          <small>&copy; 2026 MyPortal Application</small>
        </footer>
      </body>
    </html>
  );
}
```

> **Tip on Bootstrap JS (Dropdowns / Hamburger Toggle):** Bootstrap's CSS works immediately in Server Components, while interactive JS components (like collapsible mobile menus) require importing Bootstrap's JS bundle inside a Client Component (`"use client"`). For standard navbars, `navbar-expand` with `flex-row` links works without extra JS!

---

## 📝 Lab 20 Tasks Checklist & Hints

| # | Type | Practical Task | Key Concept / Hint to Apply |
| :--- | :--- | :--- | :--- |
| **1** | **A** | Create a Next.js app with **Home**, **Contact**, and **About** pages. | Keep `app/page.tsx` for `/`, and create `app/about/page.tsx` and `app/contact/page.tsx` (`Section 1`). |
| **2** | **A** | Create a Next.js app with a **basic Layout**. | Add a shared Header and Footer around `{children}` in `app/layout.tsx` (`Section 3`). |
| **3** | **B** | Create a Next.js app with a **Layout using Bootstrap**. | Run `npm install bootstrap`, import `bootstrap/dist/css/bootstrap.min.css` in `layout.tsx`, and style your navbar/container/footer using `className` (`Section 3`). |
| **4** | **B** | Create a Next.js app with **navigation between different pages**. | Use `<Link href="/">`, `<Link href="/about">`, and `<Link href="/contact">` in your navbar and verify smooth transitions without browser refresh (`Section 2`). |

---

## 🧠 Self-Check Questions (Before Viva)

1. In Next.js App Router, what file name **must** exist inside `app/about/` for `http://localhost:3000/about` to work?
2. Why should internal navigation use `<Link href="/about">` from `next/link` instead of a standard `<a href="/about">` tag?
3. Why does React/Next.js require `className="container"` instead of `class="container"` when using Bootstrap classes?
4. If you place a `<nav>` inside `app/layout.tsx`, do you need to copy-paste it into `about/page.tsx` and `contact/page.tsx`?
