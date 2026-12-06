# Lab 19: Next.js Application Setup & Project Structure — Student Reference Guide

> **How to use this guide:** This document introduces **Next.js** (a full-stack React framework), walks through the `create-next-app` setup wizard, and explains every folder and file in a default Next.js **App Router** project. Study the breakdown below to complete **Lab 19** independently.

---

## 🎯 Learning Objectives

By the end of this lab, you should be able to:

* Create a new Next.js project using `npx create-next-app@latest`.
* Understand the interactive CLI setup options (TypeScript, ESLint, Tailwind CSS, App Router).
* Identify the purpose of every file and folder in the default Next.js project structure.
* Explain how `layout.tsx` wraps `page.tsx` to render pages in the browser.
* Edit `page.tsx` and run the development server (`npm run dev`).

---

## 💡 Real-Life Analogy: Empty Workshop vs. Furnished Smart Studio

* **Plain React (`vite` / CRA)** is like renting an **empty room**: you have to install and wire your own router (`react-router-dom`), configure code splitting, and set up backend APIs separately.
* **Next.js** is a **pre-wired smart studio**: out of the box, it gives you **folder-based routing**, **Server Components** (fast initial page loads + SEO), **Image/Font optimization**, and **API Route Handlers** in one unified project.

---

## 🗺️ Visual Diagram: Default Next.js App Router Structure

```text
  my-next-app/
  ├── public/                ◄── Static files served at "/" (e.g., /logo.png)
  ├── src/ (optional)
  │   └── app/               ◄── App Router root (every folder = a URL route!)
  │       ├── layout.tsx     ◄── Root HTML shell (<html>, <body>, {children})
  │       ├── page.tsx       ◄── UI for the Home route ("/")
  │       ├── globals.css    ◄── Global CSS styles applied across the app
  │       └── favicon.ico    ◄── Browser tab icon
  ├── next.config.ts         ◄── Next.js framework configuration
  ├── package.json           ◄── Dependencies & scripts ("dev", "build", "start")
  ├── tsconfig.json          ◄── TypeScript compiler settings
  └── node_modules/          ◄── Installed NPM packages
```

---

## 📚 Concept Breakdown & Syntax Patterns

### 1. Creating & Running a Next.js App

Run the official scaffolding command in your terminal:

```bash
npx create-next-app@latest my-next-app
cd my-next-app
npm run dev
```

Open **`http://localhost:3000`** in your browser to see the live application.

#### Recommended CLI Prompts Walkthrough
| Prompt | Recommended Choice | Why? |
| :--- | :--- | :--- |
| **TypeScript?** | **Yes** | Catches type errors early (`.tsx` files) |
| **ESLint?** | **Yes** | Highlights code bugs & style issues |
| **Tailwind CSS?** | **Yes** (or No if using Bootstrap later) | Utility-first CSS framework |
| **`src/` directory?** | **Yes** or **No** (remember which you picked!) | Keeps source files inside `src/app/` vs. `app/` |
| **App Router?** | **Yes** | Modern Next.js routing standard (required for Labs 20–30) |

---

### 2. Purpose of Core Files (Reference for Your Structure Note)

| File / Folder | Role in the Application |
| :--- | :--- |
| **`app/layout.tsx`** | The **Root Layout**—must contain `<html>` and `<body>` tags. Any UI placed here (like a navbar) appears on *every* page, and `{children}` renders the active `page.tsx`. |
| **`app/page.tsx`** | The **Home Page** component mapped to `/`. Must export a React component as `export default function ...`. |
| **`app/globals.css`** | Global stylesheet imported once inside `layout.tsx`. |
| **`public/`** | Holds images, icons, or `.txt` files accessible directly from `/filename.ext`. |
| **`next.config.ts` (`.mjs`)** | Customizes Next.js behavior (allowed image domains, redirects, compiler options). |
| **`tsconfig.json`** | TypeScript settings, including path aliases like `@/*` pointing to root/src. |
| **`package.json`** | Stores scripts (`dev` for development, `build` for production bundle, `start` to serve production build) and dependencies (`next`, `react`, `react-dom`). |

---

### 3. How `layout.tsx` & `page.tsx` Work Together

```text
  app/layout.tsx                         app/page.tsx
  ──────────────                         ────────────
  <html>                                 export default function Home() {
    <body>                                 return <h1>Welcome!</h1>;
      {children}  ◄─── injects ───────   }
    </body>
  </html>
```

#### Generic `page.tsx` Example

```tsx
// app/page.tsx (or src/app/page.tsx)
export default function HomePage() {
  return (
    <main style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>Welcome to Next.js Practice</h1>
      <p>Edit this component and save to see instant Fast Refresh!</p>
    </main>
  );
}
```

> **Teaching Tip:** Notice how saving `page.tsx` updates the browser **instantly** without restarting `npm run dev`—this feature is called **Fast Refresh**.

---

## 📝 Lab 19 Tasks Checklist & Hints

| # | Type | Practical Task | Key Concept / Hint to Apply |
| :--- | :--- | :--- | :--- |
| **1** | **A** | Set up a Next.js project using `npx create-next-app@latest`. | Choose **App Router: Yes** and **TypeScript: Yes**, then run `npm run dev` (`Section 1`). |
| **2** | **A** | Explore the default project structure created by `create-next-app`. | Open `package.json`, `app/layout.tsx`, `app/page.tsx`, `next.config.*`, and `public/` in VS Code (`Sections 1 & 2`). |
| **3** | **A** | Update the first `page.tsx` file to display `"Hello World from Next Application"`. | Replace the starter JSX inside `export default function Home()` with your heading (`Section 3`). |
| **4** | **B** | Write a detailed note on the project structure of a Next.js application. | Document the folder tree and explain each file's role (`layout.tsx`, `page.tsx`, `globals.css`, `public/`, `next.config.*`, `tsconfig.json`, `package.json`) (`Section 2`). |

---

## 🧠 Self-Check Questions (Before Viva)

1. What is the difference between `npm run dev` and `npm run build` + `npm start` in `package.json`?
2. Why must `app/layout.tsx` accept and render `{children}`?
3. What is the difference between the `app/` folder and the `public/` folder?
4. Why do Next.js component files use the `.tsx` extension instead of `.ts`?
