# Lab 09: Route Handlers, Route Parameters & Query Parameters in ExpressJS — Student Reference Guide

> **How to use this guide:** This document explains HTTP methods (`GET`, `POST`, `PUT`, `DELETE`), dynamic **Route Parameters** (`req.params`), **Query Parameters** (`req.query`), pagination math, and filtering in ExpressJS. Study the generic patterns below to solve **Lab 09** independently.

---

## 🎯 Learning Objectives

By the end of this lab, you should be able to:

* Handle different HTTP methods (`GET`, `POST`, `PUT`, `DELETE`) on the same endpoint path.
* Test non-`GET` routes using tools like **Postman**, **Thunder Client**, or `curl`.
* Capture dynamic URL segments using single and multiple **Route Parameters** (`req.params`).
* Read optional search/filter pairs using **Query Parameters** (`req.query`).
* Build logic-driven routes (number ranges, pagination with `.slice()`, and filtering arrays with `.filter()`).

---

## 💡 Real-Life Analogy: Ordering at a Coffee Shop

* **HTTP Methods (`GET`, `POST`, `PUT`, `DELETE`)** are the **action verbs** on the same counter (`/coffee`):
  * `GET /coffee` → *Read* the menu / check orders.
  * `POST /coffee` → *Place* a new coffee order.
  * `PUT /coffee` → *Modify* an existing order.
  * `DELETE /coffee` → *Cancel* an order.
* **Route Parameters (`/table/:tableNo`)** identify **which specific item/resource** you are pointing at (required part of the URL path).
* **Query Parameters (`/menu?size=large&sugar=low`)** are **extra preferences/filters** after `?` (optional `key=value` pairs separated by `&`).

---

## 🗺️ Visual Diagram: Anatomy of an Express URL

```text
  http://localhost:3000 /store /electronics /laptop ? brand=Dell & maxPrice=60000
                        └────┬──────────────┬─────┘ └─────────┬─────────────────┘
                             │              │                 │
                    Route Path        Route Params        Query Params
                                    (req.params)          (req.query)
                          { department: "electronics",   { brand: "Dell",
                            item: "laptop" }               maxPrice: "60000" }
```

---

## 📚 Concept Breakdown & Syntax Patterns

### 1. HTTP Methods (CRUD Route Handlers)

A single URL path can respond differently depending on the HTTP method used:

| HTTP Method | Typical Purpose | Express Method | Browser Address Bar? |
| :--- | :--- | :--- | :--- |
| **`GET`** | Retrieve/Read data | `app.get("/path", ...)` | Yes |
| **`POST`** | Create/Insert new data | `app.post("/path", ...)` | No (use Postman / Thunder Client) |
| **`PUT`** | Update/Replace existing data | `app.put("/path", ...)` | No (use Postman / Thunder Client) |
| **`DELETE`** | Remove data | `app.delete("/path", ...)` | No (use Postman / Thunder Client) |

```javascript
const express = require("express");
const app = express();

app.get("/task", (req, res) => res.send("All Tasks Retrieved"));
app.post("/task", (req, res) => res.send("New Task Created"));
app.put("/task", (req, res) => res.send("Task Updated"));
app.delete("/task", (req, res) => res.send("Task Deleted"));
```

> **Teaching Tip:** Browsers only send `GET` requests when you type a URL in the address bar. Show students how to use **Thunder Client** (VS Code extension) or **Postman** to test `POST`, `PUT`, and `DELETE`!

---

### 2. Single & Multiple Route Parameters (`req.params`)

Prefix a segment with a colon (`:paramName`) to capture whatever value appears in that position of the URL.

```javascript
// Single Route Parameter
app.get("/employee/:empId", (req, res) => {
  const empId = req.params.empId;
  res.send(`Viewing profile for Employee ID: ${empId}`);
});

// Multiple Route Parameters (using ES6 destructuring from Lab 02)
app.get("/library/:section/:rack", (req, res) => {
  const { section, rack } = req.params;
  res.send(`Section: ${section}, Rack: ${rack}`);
});
```

*Visiting `GET /library/Science/R4` outputs:* `Section: Science, Rack: R4`.

---

### 3. Query Parameters (`req.query`)

Query parameters appear after `?` in the URL (`?key1=val1&key2=val2`). Express automatically parses them into `req.query`—no need to change the route path string!

```javascript
// Route path stays "/filter" (do NOT put ? inside app.get)
app.get("/filter", (req, res) => {
  const { brand, ram } = req.query;

  if (!brand && !ram) {
    return res.send("Please provide query parameters like ?brand=Dell&ram=16GB");
  }

  res.send(`Brand: ${brand}, RAM: ${ram}`);
});
```

---

### 4. Logic with Route Parameters (Number Sequences & Ranges)

Remember: `req.params` values are **strings** (`"10"`). Always convert them with `Number()` (or `parseInt()`) and check `isNaN(...)` before looping.

```javascript
// Example: Print even numbers between :from and :to
app.get("/evens/:from/:to", (req, res) => {
  const start = Number(req.params.from);
  const end = Number(req.params.to);

  if (isNaN(start) || isNaN(end) || start > end) {
    return res.status(400).send("Invalid numeric range!");
  }

  const evens = [];
  for (let i = start; i <= end; i++) {
    if (i % 2 === 0) {
      evens.push(i);
    }
  }

  res.json({ range: `${start} to ${end}`, evenNumbers: evens });
});
```

---

### 5. Pagination Using Query Parameters

Pagination splits a large list into smaller "pages" using `page` (which page?) and `limit` (how many items per page?). Always provide sensible defaults (`page = 1`, `limit = 5`) in case the user omits them!

```text
  Array: [Item0, Item1, Item2, Item3, Item4, Item5, Item6, Item7]  (limit = 3)
          └──── Page 1 ────┘  └──── Page 2 ────┘  └── Page 3 ──┘
          index 0..2          index 3..5          index 6..7

  Formula:
    startIndex = (page - 1) * limit
    endIndex   = page * limit
    results    = data.slice(startIndex, endIndex)
```

```javascript
const books = ["Book 1", "Book 2", "Book 3", "Book 4", "Book 5", "Book 6", "Book 7"];

app.get("/books", (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 3;

  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;

  const paginatedBooks = books.slice(startIndex, endIndex);
  res.json({ page, limit, totalItems: books.length, data: paginatedBooks });
});
```

---

### 6. Combining Route Params + Query Params (Filtering)

Real APIs often use a **route parameter** for the main resource group and **query parameters** for optional filters—using `.filter()` from [Lab 02](./lab_02_revision_of_es6_reference_guide.md):

```javascript
const catalog = [
  { name: "Notebook", category: "stationery", price: 120 },
  { name: "Pen Set", category: "stationery", price: 250 },
  { name: "Backpack", category: "bags", price: 1500 }
];

// Example: GET /catalog/stationery?maxPrice=200
app.get("/catalog/:category", (req, res) => {
  const category = req.params.category.toLowerCase();
  const maxPrice = Number(req.query.maxPrice);

  let results = catalog.filter((item) => item.category.toLowerCase() === category);

  if (!isNaN(maxPrice)) {
    results = results.filter((item) => item.price <= maxPrice);
  }

  res.json(results);
});
```

---

## 📝 Lab 09 Tasks Checklist & Hints

| # | Type | Practical Task | Key Concept / Hint to Apply |
| :--- | :--- | :--- | :--- |
| **1** | **A** | Demonstrate `GET`, `POST`, `PUT`, and `DELETE` route handlers on `/order`. | Register `app.get`, `app.post`, `app.put`, `app.delete` on `"/order"` with the exact messages and test in Postman/Thunder Client (`Section 1`). |
| **2** | **A** | Demonstrate single Route Parameter with `/student/:id`. | Read `req.params.id` and display it (`Section 2`). |
| **3** | **A** | Demonstrate multiple Route Parameters with `/college/:department/:course`. | Destructure `{ department, course }` from `req.params` (`Section 2`). |
| **4** | **A** | Demonstrate Query Parameters on `/search` for `category` and `price`. | Read `req.query.category` and `req.query.price` (`Section 3`). |
| **5** | **B** | Find Odd Numbers **till** a value given via Route Parameter. | Convert `req.params.n` with `Number()`, loop `1` to `n`, and keep numbers where `i % 2 !== 0` (`Section 4`). |
| **6** | **B** | Find Odd Numbers **between** two values given via Route Parameters. | Use two params (`/:start/:end`), validate `start <= end`, and collect odd numbers (`Section 4`). |
| **7** | **B** | Implement **Pagination** using Query Parameters. | Read `page` and `limit` from `req.query` with defaults, then slice your array with `(page - 1) * limit` to `page * limit` (`Section 5`). |
| **8** | **C** | Implement **Product Filtering** using both Route Parameters and Query Parameters. | Match the required category/type via `req.params` and optional price/brand filters via `req.query` using `.filter()` (`Section 6`). |

---

## 🧠 Self-Check Questions (Before Viva)

1. Why do we test `POST /order`, `PUT /order`, and `DELETE /order` in Postman/Thunder Client instead of typing the URL in Chrome?
2. When should an API designer use a **Route Parameter** (`/student/:id`) vs. a **Query Parameter** (`/search?category=Mobile`)?
3. What happens if you forget `Number(...)` on `req.query.price` and check `item.price <= req.query.price` or do `page + 1`?
4. In pagination, if `page = 2` and `limit = 5`, what are `startIndex` and `endIndex`?
