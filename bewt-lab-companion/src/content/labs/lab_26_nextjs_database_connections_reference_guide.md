# Lab 26: Connecting Next.js Directly to Databases (MySQL, PostgreSQL & MongoDB) — Student Reference Guide

> **How to use this guide:** This document explains how Next.js **Server Components** and **Route Handlers** connect directly to **MySQL**, **PostgreSQL**, and **MongoDB**, execute safe parameterized queries (`getAll`, `getByID`, `search`), and query related tables. Study the generic patterns below to complete **Lab 26** independently.

---

## 🎯 Learning Objectives

By the end of this lab, you should be able to:

* Store database credentials securely inside `.env.local` (never hardcoded or sent to the browser).
* Fetch records from **MySQL** (`mysql2/promise`), **PostgreSQL** (`pg`), and **MongoDB** (`mongodb` / `mongoose`) inside Next.js.
* Implement **parameterized queries** for `getAll`, `getByID`, and `search` (`LIKE`) to prevent **SQL Injection**.
* Perform relational queries across two linked MySQL tables (foreign-key filtering using Next.js `searchParams` or `[id]`).

---

## 💡 Real-Life Analogy: Bank Vault Back-Office vs. Public Lobby

* **Client Components (`"use client"`) = The Public Lobby:** Anything sent here is visible in the user's browser DevTools—**never** connect to a database or store passwords here!
* **Server Components & Route Handlers = The Locked Back-Office:** Database drivers (`mysql2`, `pg`, `mongodb`) run strictly on the Node.js server, read secrets from `.env.local`, fetch only the needed rows, and hand clean HTML/JSON to the lobby.

---

## 🗺️ Visual Diagram: Server-Side Database Query & Search Flow

```text
  [ Browser ]  GET /orders?q=laptop  (searchParams.q === "laptop")
       │
       ▼
  [ Next.js Server Component ] (app/orders/page.tsx)
       │  Reads process.env.MYSQL_HOST from .env.local
       │  Runs parameterized query: "SELECT * FROM orders WHERE title LIKE ?"
       ▼
  [ Database Pool (MySQL / Postgres / MongoDB) ]
       │
       └──► Returns matching rows ──► Rendered securely as HTML!
```

---

## 📚 Concept Breakdown & Syntax Patterns

### 1. Environment Variables (`.env.local`) & Connection Pools

Create `.env.local` in your Next.js project root (automatically ignored by `.gitignore`):

```env
MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASSWORD=your_password
MYSQL_DATABASE=lab_db

PG_CONNECTION_STRING=postgresql://postgres:your_password@localhost:5432/lab_db
MONGODB_URI=mongodb://127.0.0.1:27017/lab_db
```

Install the database drivers you need:

```bash
npm install mysql2 pg mongodb
```

Create reusable connection pools in `src/lib/` so Next.js hot reloads don't open hundreds of duplicate connections:

```typescript
// 1. MySQL Pool (src/lib/mysql.ts)
import mysql from "mysql2/promise";

export const mysqlPool = mysql.createPool({
  host: process.env.MYSQL_HOST,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DATABASE,
});
```

```typescript
// 2. PostgreSQL Pool (src/lib/postgres.ts)
import { Pool } from "pg";

export const pgPool = new Pool({
  connectionString: process.env.PG_CONNECTION_STRING,
});
```

```typescript
// 3. MongoDB Client (src/lib/mongodb.ts)
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI!);
export const mongoClientPromise = client.connect();
```

---

### 2. Fetching Data from MySQL, Postgres & MongoDB

Always use **placeholders** (`?` in MySQL, `$1` in PostgreSQL) instead of string concatenation (`"WHERE id = " + id`) to prevent **SQL Injection**:

```typescript
// MySQL: getAll, getByID, and search
const [allRows] = await mysqlPool.query("SELECT * FROM courses");
const [byIdRows] = await mysqlPool.query("SELECT * FROM courses WHERE CourseID = ?", [id]);
const [searchRows] = await mysqlPool.query(
  "SELECT * FROM courses WHERE Title LIKE ?",
  [`%${keyword}%`]
);

// PostgreSQL: uses $1, $2 placeholders and returns .rows
const pgResult = await pgPool.query("SELECT * FROM courses WHERE id = $1", [id]);
const courses = pgResult.rows;

// MongoDB: connect & query collection
const client = await mongoClientPromise;
const docs = await client.db("lab_db").collection("courses").find({}).toArray();
```

---

### 3. Implementing Search & Foreign-Key Filtering (`searchParams`)

In Next.js Server Components, `<form method="GET">` submits a `?q=keyword` query string straight into `searchParams`—zero client-side JavaScript required!

```tsx
// app/orders/page.tsx — Generic Customer & Order example
import { mysqlPool } from "@/lib/mysql";

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; customerId?: string }>;
}) {
  const { q = "", customerId } = await searchParams;

  let query = "SELECT * FROM Orders";
  const values: (string | number)[] = [];

  if (customerId) {
    query += " WHERE CustomerID = ?";
    values.push(Number(customerId));
  } else if (q.trim()) {
    query += " WHERE OrderTitle LIKE ?";
    values.push(`%${q.trim()}%`);
  }

  const [orders] = await mysqlPool.query(query, values);

  return (
    <main className="p-4">
      <form method="GET" className="mb-4">
        <input type="text" name="q" defaultValue={q} placeholder="Search orders..." />
        <button type="submit">Search</button>
      </form>
      <pre>{JSON.stringify(orders, null, 2)}</pre>
    </main>
  );
}
```

> **Teaching Tip:** On the detail page (`app/users/[id]/page.tsx`), `getTasksByUserID(id)` is just a parameterized `SELECT * FROM Task WHERE UserID = ?` (or a `JOIN` with `User` to also display `UserName`)!

---

## 📝 Lab 26 Tasks Checklist & Hints

| # | Type | Practical Task | Key Concept / Hint to Apply |
| :--- | :--- | :--- | :--- |
| **1** | **A** | Fetch data from **MySQL** in a Next.js app. | Set up `mysql2/promise` pool with `.env.local` and run `mysqlPool.query("SELECT * FROM ...")` in a Server Component (`Sections 1 & 2`). |
| **2** | **A** | Fetch data from **PostgreSQL** in a Next.js app. | Set up `pg` `Pool` with `PG_CONNECTION_STRING` and read `result.rows` (`Sections 1 & 2`). |
| **3** | **B** | Fetch data from **MongoDB** in a Next.js app. | Connect via `MongoClient` (or `mongoose`) on the server and call `.find({}).toArray()` (`Sections 1 & 2`). |
| **4** | **B** | Perform `getAll`, `getByID`, and `search` on a MySQL table. | Use `[id]` dynamic route for `getByID`, `searchParams` + `LIKE ?` (`%term%`) for `search`, and parameterized `?` placeholders (`Sections 2 & 3`). |
| **5** | **C** | Perform `getAll`, `getByID`, `search`, and `getTasksByUserID` on MySQL `User` (`UserID`, `UserName`, `Password`) & `Task` (`TaskID`, `TaskTitle`, `TaskDescription`, `IsCompleted`, `UserID`) tables. | Create both tables with a foreign key `UserID`, never display `Password` in UI/JSON, and filter tasks with `WHERE UserID = ?` (`Section 3`). |

---

## 🧠 Self-Check Questions (Before Viva)

1. Why must database connection code and `.env.local` secrets NEVER be imported inside a `"use client"` component?
2. Why is `mysqlPool.query("SELECT * FROM Task WHERE TaskID = ?", [id])` much safer than `` `SELECT * FROM Task WHERE TaskID = ${id}` ``?
3. What is the difference between `mysqlPool.query(...)` (returns `[rows, fields]`) and `pgPool.query(...)` (returns `{ rows }`)?
4. How does a plain `<form method="GET">` send a search keyword to a Next.js Server Component via `searchParams`?
