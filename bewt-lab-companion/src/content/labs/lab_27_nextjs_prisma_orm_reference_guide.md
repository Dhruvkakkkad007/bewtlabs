# Lab 27: Connecting Next.js with Database Using Prisma ORM — Student Reference Guide

> **How to use this guide:** This document introduces **Prisma ORM**, explains how `schema.prisma` models map to MySQL tables and relations, covers essential Prisma query methods, and shows how to build `getAll`, `getByID`, `search`, and foreign-key relation queries cleanly. Study the generic `Author` & `Article` example below to complete **Lab 27** independently.

---

## 🎯 Learning Objectives

By the end of this lab, you should be able to:

* Install and initialize **Prisma ORM** configured for **MySQL**.
* Define relational models (`1-to-many`) inside `prisma/schema.prisma` and sync them with MySQL.
* Create a **singleton `PrismaClient`** (`lib/prisma.ts`) safe for Next.js development reloads.
* Use core Prisma methods (`findMany`, `findUnique`, `where`, `contains`, `include`, `select`) to implement `getAll`, `getByID`, `search`, and child-by-parent queries.

---

## 💡 Real-Life Analogy: Raw SQL vs. Type-Safe Personal Assistant

* **Raw `mysql2` (Lab 26)** is like **writing SQL envelopes by hand**: one typo in a column name (`TaskTitl`) crashes at runtime, and you manually write `JOIN` queries.
* **Prisma ORM (Lab 27)** is a **smart bilingual assistant**: you describe your tables once in `schema.prisma`, run `npx prisma generate`, and get **full TypeScript autocomplete** (`prisma.article.findMany(...)`)—if you misspell a field name, VS Code underlines it in red *before* you even run the app!

---

## 🗺️ Visual Diagram: Prisma Workflow (`Schema → Sync → Generate → Query`)

```text
  1. prisma/schema.prisma   ──► Define models (Author, Article) & @relation
           │
           ▼  npx prisma db push  (or migrate dev)
  2. MySQL Database         ──► Creates/updates actual SQL tables & foreign keys
           │
           ▼  npx prisma generate
  3. @prisma/client         ──► Auto-generates typed methods in node_modules
           │
           ▼  src/lib/prisma.ts
  4. Next.js Server Pages   ──► prisma.article.findMany({ where: ... })
```

---

## 📚 Concept Breakdown & Syntax Patterns

### 1. Downloading & Initializing Prisma ORM

Run these commands inside your Next.js project:

```bash
npm install prisma --save-dev
npm install @prisma/client
npx prisma init --datasource-provider mysql
```

Update `DATABASE_URL` inside `.env`:

```env
DATABASE_URL="mysql://root:your_password@localhost:3306/lab_db"
```

---

### 2. Defining Relational Models in `prisma/schema.prisma`

Here is a generic 1-to-many schema (`Author` has many `Article`s). Notice `@id`, `@default(autoincrement())`, and `@relation`:

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

model Author {
  AuthorID   Int       @id @default(autoincrement())
  AuthorName String
  Email      String    @unique
  articles   Article[] // Virtual relation array (1 Author -> Many Articles)
}

model Article {
  ArticleID   Int     @id @default(autoincrement())
  Title       String
  Summary     String
  IsPublished Boolean @default(false)
  AuthorID    Int
  author      Author  @relation(fields: [AuthorID], references: [AuthorID])
}
```

Push the schema to MySQL and generate the typed client (and inspect visually anytime with `npx prisma studio`!):

```bash
npx prisma db push
npx prisma generate
```

---

### 3. Singleton `PrismaClient` (`src/lib/prisma.ts`)

During development, Next.js Fast Refresh re-runs files frequently. Caching one `PrismaClient` instance on `globalThis` avoids *"Too many connections"* errors:

```typescript
// src/lib/prisma.ts
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
```

---

### 4. Exploring Core Prisma Query Methods

| Operation | Prisma Method & Pattern | Notes |
| :--- | :--- | :--- |
| **Get All** | `prisma.article.findMany()` | Returns an array of all rows |
| **Get By ID** | `prisma.article.findUnique({ where: { ArticleID: id } })` | Requires `@id` or `@unique` field |
| **Search (LIKE)** | `prisma.article.findMany({ where: { Title: { contains: q } } })` | Translates to SQL `LIKE '%q%'` |
| **Filter by FK** | `prisma.article.findMany({ where: { AuthorID: authorId } })` | Gets all child rows for a parent ID |
| **Include Parent** | `prisma.article.findMany({ include: { author: true } })` | Auto-joins related `Author` object |
| **Exclude Fields** | `prisma.author.findMany({ select: { AuthorID: true, AuthorName: true } })` | Great for hiding sensitive columns like passwords! |

```typescript
// Example combined Server Component usage
import { prisma } from "@/lib/prisma";

// 1. getAll
const allArticles = await prisma.article.findMany({ include: { author: true } });

// 2. getByID
const oneArticle = await prisma.article.findUnique({
  where: { ArticleID: 1 },
  include: { author: true },
});

// 3. search (by Title or Summary using OR)
const found = await prisma.article.findMany({
  where: {
    OR: [
      { Title: { contains: keyword } },
      { Summary: { contains: keyword } },
    ],
  },
});

// 4. getArticlesByAuthorID
const authorArticles = await prisma.article.findMany({
  where: { AuthorID: Number(authorId) },
});
```

---

## 📝 Lab 27 Tasks Checklist & Hints

| # | Type | Practical Task | Key Concept / Hint to Apply |
| :--- | :--- | :--- | :--- |
| **1** | **A** | Download and initialize Prisma ORM. | Install `prisma` & `@prisma/client`, run `npx prisma init --datasource-provider mysql`, and configure `.env` (`Section 1`). |
| **2** | **A** | Explore Prisma methods. | Test `findMany()`, `findUnique()`, `where`, `contains`, `select`, and `include` (or inspect data visually with `npx prisma studio`) (`Section 4`). |
| **3** | **A** | Use Prisma ORM to perform `getAll`, `getByID`, `search`, and `getTasksByUserID` on MySQL `User` (`UserID`, `UserName`, `Password`) and `Task` (`TaskID`, `TaskTitle`, `TaskDescription`, `IsCompleted`, `UserID`) tables. | Model `User` and `Task` with `@relation(fields: [UserID], references: [UserID])`, sync with `npx prisma db push`, use `select` to omit `Password`, and filter tasks via `where: { UserID: Number(id) }` (`Sections 2–4`). |

---

## 🧠 Self-Check Questions (Before Viva)

1. Why do we store `prisma` on `globalThis` inside `src/lib/prisma.ts` during development?
2. What is the difference between `findUnique()` and `findMany()` in Prisma?
3. When querying `User` records, how can you prevent `Password` from being returned using Prisma's `select` option?
4. What does `npx prisma generate` do after you edit `schema.prisma`?
