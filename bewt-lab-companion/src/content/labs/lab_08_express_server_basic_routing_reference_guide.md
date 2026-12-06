# Lab 08: Create Express Server with Basic Routing — Student Reference Guide

> **How to use this guide:** This document introduces **ExpressJS**, explains why developers prefer it over Node's raw `http` module, and shows clean patterns for setting up an Express app, multi-page routes, and reading `.txt` files. Study the generic examples below to build **Lab 08** on your own.

---

## 🎯 Learning Objectives

By the end of this lab, you should be able to:

* Initialize an Express project using NPM (`npm init -y`, `npm install express`).
* Create and start an Express server using `express()`, `app.get()`, and `app.listen()`.
* Understand how `res.send()` simplifies `res.writeHead()` + `res.end()` from raw `http`.
* Build a multi-page web app with clean, readable route definitions and a `404` fallback.
* Serve content from external `.txt` files using `fs.readFile()` and `path.join()` inside Express routes.

---

## 💡 Real-Life Analogy: Manual Gear Car vs. Automatic Transmission

* **Raw `http` Module (Lab 07)** is like driving a **manual car**: you manually inspect `req.url`, set `Content-Type` headers by hand (`res.writeHead`), check `req.method`, and write `if / else if` ladders for every page.
* **ExpressJS (Lab 08)** is like an **automatic car**: under the hood, it still runs on Node's `http` engine, but it automatically detects headers (`res.send()` figures out HTML vs. plain text), routes URLs cleanly (`app.get("/page", ...)`), and handles 404s effortlessly.

---

## 🗺️ Visual Diagram: Raw `http` vs. ExpressJS Routing

```text
  RAW HTTP (Lab 07)                         EXPRESSJS (Lab 08)
  ─────────────────                         ──────────────────
  http.createServer((req, res) => {         const app = express();
    if (req.url === "/") {                  app.get("/", (req, res) => ...);
      res.writeHead(200, ...);              app.get("/info", (req, res) => ...);
      res.end("...");                       app.get("/faq", (req, res) => ...);
    } else if (req.url === "/info") {       app.use((req, res) => {
      ...                                     res.status(404).send("Not Found");
    } else { ... }                          });
  });
```

---

## 📚 Concept Breakdown & Syntax Patterns

### 1. Project Setup & "Hello World" in ExpressJS

Before writing code, set up your project folder using the NPM commands from [Lab 03](./lab_03_practice_npm_cli_commands_reference_guide.md):

```bash
mkdir express-lab
cd express-lab
npm init -y
npm install express
```

Then create `server.js`:

```javascript
const express = require("express");
const app = express();

const PORT = 3000;

// Handle GET requests to the root path "/"
app.get("/", (req, res) => {
  res.send("Express Server is running!");
});

app.listen(PORT, () => {
  console.log(`Server started at http://localhost:${PORT}`);
});
```

> **Note on `res.send()`:** Unlike `res.end()` in Lab 07, `res.send()` automatically sets the `Content-Type` header (HTML if your string contains tags like `<h1>`, or plain text otherwise) and ends the response in one step.

---

### 2. Multi-Page Routing & `404` Catch-All

In Express, each page gets its own clean `app.get()` block. Express matches routes **top-to-bottom**—so put a catch-all `app.use(...)` at the **very bottom** to handle unknown URLs with status `404`.

```javascript
const express = require("express");
const app = express();

app.get("/", (req, res) => {
  res.send("<h1>Welcome Home</h1><a href='/services'>Services</a>");
});

app.get("/services", (req, res) => {
  res.send("<h1>Our Services</h1><p>Web & Cloud Solutions</p>");
});

app.get("/team", (req, res) => {
  res.send("<h1>Our Team</h1><p>Meet the engineers</p>");
});

// Catch-all 404 handler (MUST come after all valid routes!)
app.use((req, res) => {
  res.status(404).send("<h1>404 - Page Not Found</h1>");
});

app.listen(3000, () => {
  console.log("Multi-page Express app running on port 3000");
});
```

---

### 3. Reading & Displaying `.txt` Files in Express

Just like Lab 07, you can pair Express with `fs.readFile()` ([Lab 06](./lab_06_practice_fs_core_module_reference_guide.md)) and `path.join()` ([Lab 04](./lab_04_practice_path_and_os_core_modules_reference_guide.md)) to serve content stored in external text files. Writing one small helper function keeps your routes DRY (Don't Repeat Yourself).

```javascript
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();

// Shared helper to read a text file and send it as the response
function sendTextFile(res, fileName) {
  const fullPath = path.join(__dirname, fileName);

  fs.readFile(fullPath, "utf8", (err, data) => {
    if (err) {
      return res.status(500).send("Unable to load requested file.");
    }
    res.type("text/plain").send(data);
  });
}

app.get("/notice", (req, res) => {
  sendTextFile(res, "notice.txt");
});

app.get("/rules", (req, res) => {
  sendTextFile(res, "rules.txt");
});

app.listen(3000, () => {
  console.log("Server reading text files on http://localhost:3000");
});
```

> **Alternative Tip:** For sending complete `.html` or static files directly, Express also provides `res.sendFile(path.join(__dirname, "file.html"))`, while `fs.readFile()` gives you direct access to the file text if you want to format or log it first.

---

## 📝 Lab 08 Tasks Checklist & Hints

| # | Type | Practical Task | Key Concept / Hint to Apply |
| :--- | :--- | :--- | :--- |
| **1** | **A** | Create a `"Hello World"` web app using ExpressJS. | Run `npm init -y` and `npm install express`, create `app = express()`, define `app.get("/", ...)`, and listen on port `3000` (`Section 1`). |
| **2** | **B** | Create a web app with **5 pages** (e.g., `/`, `/about`, `/contact`, `/services`, `/help`) using ExpressJS. | Register five `app.get(...)` routes with HTML links between them, plus a `404` handler at the bottom (`Section 2`). |
| **3** | **C** | Create a web app that reads files like `about.txt`, `contact.txt`, etc. and displays them using Express. | Create the `.txt` files in your project folder, write a helper using `path.join(__dirname, ...)` + `fs.readFile()`, and call `res.status(500).send(...)` on errors (`Section 3`). |

---

## 🧠 Self-Check Questions (Before Viva)

1. Why did we NOT need `npm install` in Lab 07 (`http`), whereas Lab 08 requires `npm install express`?
2. What happens if you place the `404` catch-all `app.use(...)` **above** `app.get("/about", ...)`?
3. How does `res.send()` differ from Node's `res.writeHead()` + `res.end()`?
4. Why is `path.join(__dirname, "about.txt")` safer than passing `"./about.txt"` directly into `fs.readFile()`? *(Hint: Remember `process.cwd()` vs. `__dirname` from [Lab 05](./lab_05_core_modules_child_process_url_events.md)!)*
