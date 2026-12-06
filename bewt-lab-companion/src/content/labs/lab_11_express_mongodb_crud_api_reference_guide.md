# Lab 11: Create CRUD API Using Express, MongoDB & Node.js — Student Reference Guide

> **How to use this guide:** This document explains how to connect **ExpressJS** to **MongoDB** using **Mongoose**, design schemas/models, and build complete **RESTful CRUD APIs** (`GET`, `POST`, `PUT`, `DELETE`). Study the generic `Book` API pattern below and apply it to build your Lab 11 APIs independently.

---

## 🎯 Learning Objectives

By the end of this lab, you should be able to:

* Connect a Node.js + Express server to MongoDB using **Mongoose**.
* Define a **Schema** (data structure & validation rules) and compile it into a **Model**.
* Parse incoming JSON request bodies using `app.use(express.json())`.
* Implement all five standard **RESTful CRUD** endpoints with proper HTTP status codes.
* Handle database errors gracefully using `async / await` and `try / catch`.

---

## 💡 Real-Life Analogy: The Library Catalog & Form Blueprint

Think of **Mongoose** as the strict clerk sitting between your **Express Server** and **MongoDB**:

* **MongoDB** is a flexible filing cabinet that accepts almost any JSON document.
* A **Mongoose Schema** is the **printed application form**—it enforces rules like *"title is required"* or *"price must be a Number"*.
* A **Mongoose Model** is the **clerk holding that form**, giving you ready-made commands (`.find()`, `.findById()`, `.create()`, `.findByIdAndUpdate()`, `.findByIdAndDelete()`) to talk to the MongoDB collection.

---

## 🗺️ Visual Diagram: RESTful CRUD Request Flow

```text
  [ Postman / Client ]
          │  (JSON Body + HTTP Method)
          ▼
  express.json() Middleware  ──► Parses JSON body into req.body
          │
          ▼
  Express Route Handler      ──► Validates & calls async Mongoose Model method
          │
          ▼
  Mongoose Model / Schema    ──► Enforces field types & talks to MongoDB
          │
          ▼
  MongoDB Collection         ──► Persists / retrieves documents on disk
```

---

## 📚 Concept Breakdown & Syntax Patterns

### 1. Project Setup & Database Connection

Install Express and Mongoose in a new folder:

```bash
npm init -y
npm install express mongoose
```

Connect to your local MongoDB instance (running on port `27017`):

```javascript
const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.json()); // CRITICAL: Enables reading JSON from req.body!

mongoose
  .connect("mongodb://127.0.0.1:27017/campus_practice")
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err.message));
```

---

### 2. Defining a Mongoose Schema & Model

A Schema describes the shape of documents inside a collection. Mongoose automatically pluralizes the model name for the collection (e.g., `"Book"` → `books`).

```javascript
// models/Book.js
const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    available: { type: Boolean, default: true }
  },
  { timestamps: true } // Automatically adds createdAt & updatedAt
);

module.exports = mongoose.model("Book", bookSchema);
```

---

### 3. Complete RESTful CRUD Endpoints Pattern

| Operation | HTTP Method & URL | Mongoose Method | Success Status |
| :--- | :--- | :--- | :--- |
| **Create** | `POST /api/books` | `Model.create(req.body)` | `201 Created` |
| **Read All** | `GET /api/books` | `Model.find()` | `200 OK` |
| **Read One** | `GET /api/books/:id` | `Model.findById(req.params.id)` | `200 OK` (or `404`) |
| **Update** | `PUT /api/books/:id` | `Model.findByIdAndUpdate(id, req.body, { new: true })` | `200 OK` (or `404`) |
| **Delete** | `DELETE /api/books/:id` | `Model.findByIdAndDelete(req.params.id)` | `200 OK` (or `404`) |

```javascript
const Book = require("./models/Book");

// CREATE a new record
app.post("/api/books", async (req, res) => {
  try {
    const saved = await Book.create(req.body);
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// READ all records
app.get("/api/books", async (req, res) => {
  try {
    const list = await Book.find();
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// READ a single record by MongoDB _id
app.get("/api/books/:id", async (req, res) => {
  try {
    const item = await Book.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Record not found" });
    res.json(item);
  } catch (err) {
    res.status(400).json({ message: "Invalid ID format" });
  }
});

// UPDATE a record by _id ({ new: true } returns the updated document!)
app.put("/api/books/:id", async (req, res) => {
  try {
    const updated = await Book.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!updated) return res.status(404).json({ message: "Record not found" });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE a record by _id
app.delete("/api/books/:id", async (req, res) => {
  try {
    const deleted = await Book.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Record not found" });
    res.json({ message: "Deleted successfully", deleted });
  } catch (err) {
    res.status(400).json({ message: "Invalid ID format" });
  }
});
```

> **Teaching Tip:** Always test with **Postman / Thunder Client** by setting `Body → raw → JSON`, and remind students that `findByIdAndUpdate` returns the **old** document by default unless `{ new: true }` is passed!

---

## 📝 Lab 11 Tasks Checklist & Hints

| # | Type | Practical Task | Key Concept / Hint to Apply |
| :--- | :--- | :--- | :--- |
| **1** | **A** | Create a RESTful CRUD API for **Faculty** (`Node.js`, `Express`, `MongoDB`). | Design a `Faculty` schema (e.g., `name`, `email`, `department`, `designation`) and wire all 5 CRUD routes (`Sections 2 & 3`). |
| **2** | **B** | Create a RESTful CRUD API for **Student** (`Node.js`, `Express`, `MongoDB`). | Design a `Student` schema (e.g., `name`, `enrollmentNo`, `branch`, `semester`) and verify `POST`, `GET`, `PUT`, and `DELETE` in Postman (`Sections 2 & 3`). |
| **3** | **C** | Create a RESTful CRUD API for **Product** (`Node.js`, `Express`, `MongoDB`). | Design a `Product` schema (e.g., `name`, `category`, `price`, `stock`) with numeric validation (`min: 0`) and full CRUD routes (`Sections 2 & 3`). |

---

## 🧠 Self-Check Questions (Before Viva)

1. What happens if you forget `app.use(express.json())` and try to read `req.body` inside a `POST` route?
2. Why do we pass `{ new: true }` as the third argument to `findByIdAndUpdate()`?
3. What is the difference between HTTP status codes `201`, `400`, `404`, and `500` in a CRUD API?
4. Why do all Mongoose database calls use `async / await` wrapped in `try / catch`?
