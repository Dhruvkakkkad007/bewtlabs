# Lab 10: ExpressJS Middleware & MongoDB Setup — Student Reference Guide

> **How to use this guide:** This document introduces **Express Middleware** (`app.use` and `express.static()`) and **MongoDB + MongoDB Compass** fundamentals. It bridges your Express server knowledge from Labs 08–09 into persistent NoSQL databases. Study the generic examples below to complete **Lab 10** independently.

---

## 🎯 Learning Objectives

By the end of this lab, you should be able to:

* Explain what **Middleware** is in ExpressJS and how `req`, `res`, and `next()` work together.
* Write custom application-level middleware that executes on every incoming HTTP request.
* Serve static assets (`.txt`, `.html`, images, CSS) automatically using `express.static()`.
* Install and connect **MongoDB Community Server** with **MongoDB Compass**.
* Create databases, collections, and JSON-like **documents** in MongoDB.

---

## 💡 Real-Life Analogy: Airport Security & Self-Service Kiosk

1. **Custom Middleware = Airport Security Checkpoint:** Every passenger (**request**) arriving at the airport must pass through the security scanner (`app.use`) **before** reaching their boarding gate (**route handler** like `/about` or `/order`). The officer checks your boarding pass (`req.method`, `req.url`) and waves you forward (`next()`). If the officer forgets to wave you forward, you stay stuck at the gate forever!
2. **Static Middleware (`express.static`) = Public Brochure Rack:** Instead of hiring a receptionist to manually write a route for every brochure (`app.get("/file1.txt")`, `app.get("/logo.png")`), you place all public files in one folder and let `express.static()` serve any requested file automatically.
3. **MongoDB = Filing Cabinets with Flexible Folders:** Unlike rigid Excel spreadsheets (SQL tables), a MongoDB **collection** is a drawer holding **documents** (JSON files)—each document can hold nested details without fixed columns.

---

## 🗺️ Visual Diagrams

### Diagram 1: Express Middleware Pipeline

```text
  Incoming Request (GET /dashboard)
          │
          ▼
  ┌─────────────────────────────────────────┐
  │  1. Custom Middleware: app.use(...)     │
  │     Logs req.method & req.url           │
  │     Calls next() ───────────────────────┼──► Hands control forward!
  └─────────────────────────────────────────┘
          │
          ▼
  ┌─────────────────────────────────────────┐
  │  2. Static Middleware: express.static() │
  │     Checks if file exists in folder     │
  │     (If not found, calls next() auto)   │
  └─────────────────────────────────────────┘
          │
          ▼
  ┌─────────────────────────────────────────┐
  │  3. Route Handler: app.get("/dashboard")│
  │     Sends final response: res.send(...) │
  └─────────────────────────────────────────┘
```

### Diagram 2: SQL vs. MongoDB Structure

```text
  Relational (SQL / MySQL)           NoSQL (MongoDB)
  ────────────────────────           ───────────────
  Database                    ──►    Database       (e.g., collegeDB)
    └── Table                 ──►      └── Collection (e.g., courses)
          └── Row             ──►            └── Document (JSON/BSON object)
                └── Column    ──►                  └── Field (key: value)
```

---

## 📚 Concept Breakdown & Syntax Patterns

### 1. Custom Application-Level Middleware

Use `app.use((req, res, next) => { ... })` **above** your route handlers so it runs on every request. Useful properties inside `req` include `req.method` (e.g., `"GET"`) and `req.url` (e.g., `"/profile"`).

```javascript
const express = require("express");
const app = express();

// Custom logger middleware (runs on EVERY request)
app.use((req, res, next) => {
  console.log("--- Incoming Request ---");
  console.log(`Method: ${req.method}`);
  console.log(`Path:   ${req.url}`);
  next(); // CRITICAL: Passes control to the matching route below!
});

app.get("/home", (req, res) => {
  res.send("Welcome to Home Page");
});

app.get("/profile", (req, res) => {
  res.send("User Profile Page");
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
```

> **What happens if you omit `next()`?** The browser tab will spin indefinitely waiting for a response because execution stops inside the middleware without ever reaching `res.send()`!

---

### 2. Static Middleware (`express.static()`)

In Labs 07 and 08, you manually read `.txt` files using `fs.readFile()` for every single route. With `express.static()`, Express automatically exposes every file inside a chosen directory over HTTP.

```javascript
const express = require("express");
const path = require("path");
const app = express();

// Option A: Expose files in the current project folder (__dirname)
// Warning: In real production apps, prefer Option B so server code isn't exposed!
app.use(express.static(__dirname));

// Option B (Best Practice): Expose only a dedicated "public" subfolder
// app.use(express.static(path.join(__dirname, "public")));

app.listen(3000, () => {
  console.log("Static server active at http://localhost:3000");
});
```

If a file named `notes.txt` sits in that served directory, visiting `http://localhost:3000/notes.txt` displays it directly—with **zero** `app.get("/notes.txt")` route needed!

---

### 3. Installing MongoDB & MongoDB Compass

* **MongoDB Community Server (`mongod`):** The background database engine that stores data on disk and listens on default port `27017` (`mongodb://localhost:27017`).
* **MongoDB Compass:** The official visual GUI tool to browse databases, inspect collections, and insert/edit/delete documents without memorizing shell syntax.

**Quick Setup Checklist:**
1. Download & install **MongoDB Community Server** (keep *"Install MongoDB as a Service"* and *"Install MongoDB Compass"* checked during installation).
2. Open **MongoDB Compass** and click **Connect** using the default connection string `mongodb://localhost:27017`.
3. Verify the left sidebar shows default system databases (`admin`, `config`, `local`).

---

### 4. Creating Databases, Collections & Documents

In MongoDB Compass:
1. Click **Create Database (+)** → enter a **Database Name** (e.g., `campus_db`) and your first **Collection Name** (e.g., `books`).
2. Open the collection → click **Add Data → Insert Document**.
3. Enter valid **JSON** (keys and string values must use **double quotes** `"`):

```json
{
  "title": "Clean Code",
  "author": "Robert C. Martin",
  "pages": 464,
  "available": true
}
```

4. Notice MongoDB automatically generates a unique **`_id`** (`ObjectId`) field for every inserted document!

> **Teaching Tip:** Remind students that valid JSON requires double quotes `"key": "value"` and **no trailing comma** after the last field—unlike relaxed JS object literals from Lab 01.

---

## 📝 Lab 10 Tasks Checklist & Hints

| # | Type | Practical Task | Key Concept / Hint to Apply |
| :--- | :--- | :--- | :--- |
| **1** | **A** | Demonstrate Express middleware logging `"Middleware Executed!"`, `Method`, and `URL` on every request. | Place `app.use((req, res, next) => { ... next(); })` above your routes (like `/about`) and log `req.method` and `req.url` (`Section 1`). |
| **2** | **A** | Demonstrate static middleware using `express.static()` with a file `hello.txt`. | Create `hello.txt`, add `app.use(express.static(__dirname))`, and visit `http://localhost:3000/hello.txt` (`Section 2`). |
| **3** | **A** | Install MongoDB and MongoDB Compass. | Install MongoDB Community Server + Compass and connect to `mongodb://localhost:27017` (`Section 3`). |
| **4** | **A** | Set up documents in MongoDB. | Create a database and collection in MongoDB Compass, then insert at least 3–5 valid JSON documents and inspect their auto-generated `_id` fields (`Section 4`). |

---

## 🧠 Self-Check Questions (Before Viva)

1. Why does the order of `app.use(...)` and `app.get(...)` matter in an Express application?
2. What happens to the browser request if you forget to call `next()` inside a custom middleware function?
3. Why is putting `app.use(express.static(path.join(__dirname, "public")))` safer for real projects than `app.use(express.static(__dirname))`?
4. In MongoDB, what is the difference between a **Collection** and a **Document**, and what is the purpose of the `_id` field?
