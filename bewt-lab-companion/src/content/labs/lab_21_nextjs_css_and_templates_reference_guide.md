# Lab 21: Applying CSS & HTML/CSS Templates in Next.js — Student Reference Guide

> **How to use this guide:** This document explains how to style Next.js applications using **Global CSS**, **CSS Modules**, and **external HTML/CSS templates**, including converting raw HTML into React JSX cleanly and hosting multiple templates inside one Next.js app without style conflicts.

---

## 🎯 Learning Objectives

By the end of this lab, you should be able to:

* Style Next.js pages using **Global CSS** (`globals.css`) and scoped **CSS Modules** (`*.module.css`).
* Convert a static HTML/CSS website template into valid **React JSX**.
* Place static template assets (`images`, `css`, `fonts`) properly inside the `public/` directory.
* Integrate **multiple independent templates** into separate routes inside one Next.js project.

---

## 💡 Real-Life Analogy: Shared Paint vs. Room Wallpaper

* **Global CSS (`globals.css`)** is like **painting the whole building**: one rule (`h1 { color: navy; }`) affects every page in your app—great for base fonts and resets, risky when mixing different templates!
* **CSS Modules (`Home.module.css`)** are **custom wallpaper per room**: Next.js automatically generates unique class names at build time (e.g., `Home_card__x92k`), so `.card` in Template 1 **never collides** with `.card` in Template 2.

---

## 🗺️ Visual Diagram: Converting an HTML Template into Next.js

```text
  Static HTML Template                    Next.js App Router
  ────────────────────                    ──────────────────
  index.html         ──► convert JSX ──►  app/template1/page.tsx
  css/style.css      ──► scope/import ──► app/template1/template1.module.css (or public/)
  images/banner.jpg  ──► move asset  ──►  public/template1/banner.jpg  ──► src="/template1/banner.jpg"
```

---

## 📚 Concept Breakdown & Syntax Patterns

### 1. Global CSS vs. CSS Modules

| Approach | File Naming | Scope | How to Use |
| :--- | :--- | :--- | :--- |
| **Global CSS** | `app/globals.css` | Entire application | `import "./globals.css"` inside `layout.tsx` |
| **CSS Module** | `PageName.module.css` | Only the component importing it | `import styles from "./PageName.module.css"` → `className={styles.box}` |

```css
/* app/portfolio/portfolio.module.css */
.heroCard {
  background-color: #f4f6f8;
  padding: 2rem;
  border-radius: 12px;
}
.heroTitle {
  color: #1e3a8a;
}
```

```tsx
// app/portfolio/page.tsx
import styles from "./portfolio.module.css";

export default function PortfolioPage() {
  return (
    <section className={styles.heroCard}>
      <h1 className={styles.heroTitle}>Creative Portfolio</h1>
    </section>
  );
}
```

---

### 2. HTML-to-JSX Conversion Checklist (Must-Know Rules!)

When pasting an HTML template into a `.tsx` file, React requires valid JSX syntax:

| Raw HTML | Valid React JSX in `.tsx` |
| :--- | :--- |
| `<div class="banner">` | `<div className="banner">` |
| `<label for="email">` | `<label htmlFor="email">` |
| `<img src="img/pic.jpg">` | `<img src="/img/pic.jpg" alt="description" />` *(must self-close!)* |
| `<br>`, `<hr>`, `<input type="text">` | `<br />`, `<hr />`, `<input type="text" />` |
| `style="color: red; font-size: 18px;"` | `style={{ color: "red", fontSize: "18px" }}` *(camelCase object!)* |
| `<!-- HTML comment -->` | `{/* JSX comment */}` |

> **Asset Path Rule:** Files inside `public/assets/hero.png` are always referenced from `/` as `src="/assets/hero.png"`—never write `/public/assets/hero.png`!

---

### 3. Implementing Multiple Templates Without Style Clashes

When hosting 3 different templates (e.g., a Landing Page, a Dashboard, and a Blog) in one Next.js app:

1. Give each template its own route folder: `app/template-one/page.tsx`, `app/template-two/page.tsx`, `app/template-three/page.tsx`.
2. Store each template's styles in a **CSS Module** (`template1.module.css`) or inside its own `layout.tsx` / isolated CSS file so Template 1's `body` background or `.navbar` doesn't break Template 2!
3. Add a navigation menu on the Home page (`app/page.tsx`) using `<Link>` so users can switch between all 3 templates smoothly.

```tsx
// app/page.tsx — Hub linking to multiple templates
import Link from "next/link";

export default function TemplatesHub() {
  return (
    <main style={{ padding: "2rem" }}>
      <h1>Template Showcase</h1>
      <ul>
        <li><Link href="/template-one">Template 1: Agency Landing</Link></li>
        <li><Link href="/template-two">Template 2: Personal Blog</Link></li>
        <li><Link href="/template-three">Template 3: Product Store</Link></li>
      </ul>
    </main>
  );
}
```

---

## 📝 Lab 21 Tasks Checklist & Hints

| # | Type | Practical Task | Key Concept / Hint to Apply |
| :--- | :--- | :--- | :--- |
| **1** | **A** | Apply CSS to the static website created in Lab 20. | Add custom classes in `globals.css` or per-page `*.module.css` files alongside your existing layout (`Section 1`). |
| **2** | **B** | Implement an HTML/CSS template into a Next.js application. | Download or write a clean HTML/CSS template, place images in `public/`, convert `class` → `className` and self-close tags, and import its styles (`Section 2`). |
| **3** | **C** | Implement a minimum of **3 different templates** into a Next.js application. | Create 3 separate route folders, scope CSS per template using CSS Modules (or separate route-group layouts), and link all 3 from your Home page (`Section 3`). |

---

## 🧠 Self-Check Questions (Before Viva)

1. Why do we prefer CSS Modules (`*.module.css`) over putting everything in `globals.css` when integrating multiple templates?
2. What error occurs in JSX if you forget to close `<img ...>` or `<input ...>` with `/>`?
3. If an image sits at `public/templates/t1/logo.png`, what `src` attribute should you write in `page.tsx`?
4. Why does `style="background-color: blue"` fail in `.tsx`, and what is the correct JSX syntax?
