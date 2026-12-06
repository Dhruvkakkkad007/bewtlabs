# Lab 30: Prisma Insert/Update & Automated Testing (Vitest, Jest, Playwright) — Student Reference Guide

> **How to use this guide:** This final lab combines **full database mutations** (`create` & `update` with Prisma ORM + Server Actions) and **automated testing** across three industry-standard frameworks: **Vitest**, **Jest**, and **Playwright**. Study the generic examples below to complete **Lab 30** independently.

---

## 🎯 Learning Objectives

By the end of this lab, you should be able to:

* Insert new parent and child records into MySQL using **Prisma ORM** (`prisma.model.create()`).
* Update existing records (`prisma.model.update()`), including pre-filled edit forms (`defaultValue`) and secure password updates.
* Write unit tests for Next.js components/helpers using **Vitest** and **Jest**.
* Write real-browser End-to-End (E2E) tests—filling forms and generating HTML test reports—using **Playwright**.

---

## 💡 Real-Life Analogy: Testing Pyramid in a Restaurant

1. **Vitest / Jest (Unit Tests) = Tasting Individual Ingredients:** Fast, isolated checks in seconds—does the helper function calculate tax properly? Does the `<Button />` render its label?
2. **Playwright (E2E Tests) = Secret Mystery Diner:** Opens a real Chrome/Firefox browser, visits `http://localhost:3000`, types into form inputs, clicks **Submit**, verifies the new record appears on screen, and prints a full **HTML inspection report**!

---

## 🗺️ Visual Diagram: Testing Layers & Prisma Mutation Cycle

```text
  Prisma Form Cycle:   [ Form (defaultValue) ] ──► [ Server Action ("use server") ]
                                                           │
                                                           ▼
                       [ revalidatePath() ] ◄── [ prisma.model.create / update ]

  Testing Pyramid:     [ Playwright (E2E) ]   ──► Real Browser + Form Submit + HTML Report
                       [ Vitest / Jest ]      ──► Fast Component & Function Unit Tests
```

---

## 📚 Concept Breakdown & Syntax Patterns

### 1. Insert & Update with Prisma ORM (`create` & `update`)

#### A. Insert Pattern (`prisma.model.create`)
Notice how HTML checkboxes send `"on"` when checked (and `null` when unchecked), and foreign key dropdowns/inputs arrive as strings so they must be converted with `Number(...)`:

```typescript
// src/app/actions.ts ("use server")
"use server";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

// Generic Insert Example (Author & Article)
export async function createArticle(formData: FormData) {
  const Title = String(formData.get("title") ?? "").trim();
  const Summary = String(formData.get("summary") ?? "").trim();
  const IsPublished = formData.get("isPublished") === "on"; // Checkbox -> boolean
  const AuthorID = Number(formData.get("authorId"));

  await prisma.article.create({
    data: { Title, Summary, IsPublished, AuthorID },
  });

  revalidatePath("/articles");
  redirect("/articles");
}
```

#### B. Update & Pre-filled Edit Form Pattern (`prisma.model.update`)
Fetch the current record on the server in `app/articles/edit/[id]/page.tsx` and pass `defaultValue` / `defaultChecked` to your form inputs. Store the `id` in a `<input type="hidden" name="id" value={...} />`:

```typescript
// Inside src/app/actions.ts
export async function updateArticle(formData: FormData) {
  const ArticleID = Number(formData.get("id"));
  const Title = String(formData.get("title") ?? "").trim();
  const IsPublished = formData.get("isPublished") === "on";

  await prisma.article.update({
    where: { ArticleID },
    data: { Title, IsPublished },
  });

  revalidatePath("/articles");
  redirect("/articles");
}
```

```tsx
// Pre-filled Edit Form snippet
<form action={updateArticle}>
  <input type="hidden" name="id" value={article.ArticleID} />
  <input type="text" name="title" defaultValue={article.Title} required />
  <input type="checkbox" name="isPublished" defaultChecked={article.IsPublished} />
  <button type="submit">Save Changes</button>
</form>
```

> **Change Password Tip:** Always query the user first (`findUnique`), verify `oldPassword` matches the stored password before calling `prisma.user.update({ where: { UserID }, data: { Password: newPassword } })`, and return an error message if the old password is wrong!

---

### 2. Unit Testing with Vitest

Install Vitest + React Testing Library:
```bash
npm install -D vitest @vitejs/plugin-react @testing-library/react @testing-library/jest-dom jsdom
```

Configure `vitest.config.ts` with `environment: "jsdom"` and write a `.test.tsx` file:

```tsx
// __tests__/Greeting.test.tsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import Greeting from "@/components/Greeting";

describe("Greeting Component (Vitest)", () => {
  it("displays the heading text", () => {
    render(<Greeting name="Aarav" />);
    expect(screen.getByText("Hello, Aarav!")).toBeDefined();
  });
});
```
Run with: `npx vitest run`

---

### 3. Unit Testing with Jest

Next.js provides an official `next/jest` helper (`jest.config.ts` with `testEnvironment: "jsdom"`). Install:
```bash
npm install -D jest jest-environment-jsdom @testing-library/react @testing-library/jest-dom
```

```tsx
// __tests__/MathHelper.test.ts
import { formatStatus } from "@/lib/helpers";

describe("formatStatus (Jest)", () => {
  test("returns Completed when boolean is true", () => {
    expect(formatStatus(true)).toBe("Completed");
  });
});
```
Run with: `npx jest`

---

### 4. End-to-End (E2E) Testing & Reports with Playwright

Install Playwright (select TypeScript and `tests/` folder during setup):
```bash
npm init playwright@latest
```

Make sure your Next.js dev/prod server is running (`npm run dev`), then write an E2E test simulating a real user filling a form and checking the result:

```typescript
// tests/register.spec.ts
import { test, expect } from "@playwright/test";

test("should fill form, submit, and display new entry", async ({ page }) => {
  await page.goto("http://localhost:3000/add-member");

  await page.getByPlaceholder("Enter name").fill("Riya Patel");
  await page.getByPlaceholder("Enter email").fill("riya@example.com");
  await page.getByRole("button", { name: "Submit" }).click();

  await expect(page.getByText("Riya Patel")).toBeVisible();
});
```

Run tests and generate/open the built-in HTML report:
```bash
npx playwright test
npx playwright show-report
```

---

## 📝 Lab 30 Tasks Checklist & Hints

| # | Type | Practical Task | Key Concept / Hint to Apply |
| :--- | :--- | :--- | :--- |
| **1** | **A** | Create a **Registration form** to insert user data using Prisma ORM. | Build `<form action={registerUser}>` calling `prisma.user.create({ data: { UserName, Password } })` (`Section 1A`). |
| **2** | **B** | Create a form to **add a Task** (`TaskID`, `TaskTitle`, `TaskDescription`, `IsCompleted`, `UserID`) using Prisma ORM. | Use `TaskID` auto-increment, `<input type="checkbox">` parsed via `=== "on"`, and `Number(formData.get("userId"))` for `UserID` (`Section 1A`). |
| **3** | **A** | Create a form to **change password** in the database using Prisma ORM. | Look up user by `UserID`/`UserName`, verify old password, then call `prisma.user.update()` (`Section 1B`). |
| **4** | **B** | Create a form to **edit a Task** stored in the database. | Fetch the task on `/tasks/edit/[id]/page.tsx`, pre-fill with `defaultValue`/`defaultChecked`, and update via `prisma.task.update()` (`Section 1B`). |
| **5** | **A** | Write unit test cases in Next.js using **Vitest**. | Set up `vitest.config.ts` (`jsdom`) and test a utility or React component with `describe`/`it`/`expect` (`Section 2`). |
| **6** | **A** | Write test cases in Next.js using **Jest**. | Set up `next/jest` (`jest.config.ts`) and run `npx jest` on a component or helper (`Section 3`). |
| **7** | **A** | Write basic E2E test cases using **Playwright**. | Test page navigation and heading visibility with `page.goto()` + `expect(...).toBeVisible()` (`Section 4`). |
| **8** | **B** | Write a Playwright test to **fill a form to add a user** and **generate its report**. | Fill inputs with `.fill()`, submit with `.click()`, verify the new user appears, run `npx playwright test --reporter=html`, and open `npx playwright show-report` (`Section 4`). |

---

## 🧠 Self-Check Questions (Before Viva)

1. Why do HTML edit forms in Server Components use `defaultValue={task.TaskTitle}` instead of `value={task.TaskTitle}`?
2. How does a Server Action read the boolean value of an HTML `<input type="checkbox" name="isCompleted" />` from `FormData`?
3. What is the difference between **Vitest/Jest** (unit testing) and **Playwright** (E2E testing)?
4. Where does Playwright save its generated HTML test report (`playwright-report/index.html`), and which command opens it?
