# Lab 07: Create HTTP Server Using Node.js (`http` Core Module) — Student Reference Guide

> **How to use this guide:** This document explains how Node.js creates web servers from scratch using the built-in **`http` core module**, how requests and responses flow, and how to combine `http` with `fs` and `path` to serve pages and files. Study the generic patterns below to solve **Lab 07** independently.

---

## 🎯 Learning Objectives

By the end of this lab, you should be able to:

* Explain the **Request–Response Cycle** between a browser (client) and a Node.js server.
* Create and start an HTTP server using `http.createServer()` and `server.listen()`.
* Inspect incoming request URLs (`req.url`) and send appropriate status codes and headers (`res.writeHead()`).
* Implement multi-page routing in raw Node.js (`/` Home, `/about`, `/contact`, etc.) with a `404` fallback.
* Serve content dynamically by reading `.txt` files with `fs.readFile()` inside an HTTP server.

---

## 💡 Real-Life Analogy: The Restaurant Receptionist

Imagine your Node.js server is a **restaurant receptionist** standing at a specific address (`localhost:3000`):

* **Port (`3000`)** is the **door number** where customers walk in.
* **`req` (Request Object)** is the **customer's order slip**—it tells you *which section/table* they asked for (`req.url`, like `/menu` or `/contact`) and *how* they asked (`req.method`, like `GET`).
* **`res` (Response Object)** is the **serving tray**—you attach a status tag (`200 OK` or `404 Not Found`), label the food type (`Content-Type: text/plain` or `text/html`), place the content on the tray, and call `res.end()` to hand it back.

---

## 🗺️ Visual Diagram: HTTP Request–Response Lifecycle

```text
  [ Browser / Client ]                                  [ Node.js HTTP Server ]
  http://localhost:3000/info                            Listening on Port 3000
           │                                                       │
           │  1. HTTP GET Request (req.url === "/info")            │
           ├──────────────────────────────────────────────────────►│
           │                                                       │ 2. Check req.url
           │                                                       │    (or read file via fs)
           │  3. res.writeHead(200, { "Content-Type": ... })       │
           │     res.end("Info Page Content")                      │
           │◄──────────────────────────────────────────────────────┤
           │                                                       │
```

---

## 📚 Concept Breakdown & Syntax Patterns

### 1. Creating a Minimal HTTP Server (`Hello World`)

Every `http` server follows three steps: import `http`, create the server with a `(req, res)` callback, and bind it to a port with `.listen()`.

```javascript
const http = require("http");

const PORT = 3000;

const server = http.createServer((req, res) => {
  // Set HTTP status code (200 = OK) and content type header
  res.writeHead(200, { "Content-Type": "text/plain" });

  // Send response body and close the connection
  res.end("Welcome to my Node.js Server!");
});

server.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
```

> **Important:** Whenever you edit your server `.js` file, stop the terminal (`Ctrl + C`) and restart `node filename.js` (or run with `nodemon` from [Lab 03](./lab_03_practice_npm_cli_commands_reference_guide.md)) so changes take effect!

---

### 2. Multi-Page Routing Using `req.url`

By inspecting `req.url`, a single server can return different pages for different paths. Always include an `else` branch returning `404` for unknown routes (and notice browsers often request `/favicon.ico` automatically).

| Status Code | Meaning | When to Use |
| :--- | :--- | :--- |
| **`200`** | OK | Route matched and content sent normally |
| **`404`** | Not Found | User visited a path that does not exist |
| **`500`** | Internal Server Error | Something broke on the server (e.g., missing file) |

```javascript
const http = require("http");

const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/html" });

  if (req.url === "/") {
    res.end("<h1>Home Page</h1><p>Welcome!</p>");
  } else if (req.url === "/services") {
    res.end("<h1>Services Page</h1><p>Our offerings.</p>");
  } else if (req.url === "/faq") {
    res.end("<h1>FAQ Page</h1><p>Common questions.</p>");
  } else {
    res.writeHead(404, { "Content-Type": "text/html" });
    res.end("<h1>404 - Page Not Found</h1>");
  }
});

server.listen(3000, () => {
  console.log("Multi-page server running on port 3000");
});
```

---

### 3. Serving External Files with `http` + `fs` + `path`

Hardcoding large text or HTML inside `res.end()` gets messy quickly. Instead, store content in separate files and read them on demand using `fs.readFile()` ([Lab 06](./lab_06_practice_fs_core_module_reference_guide.md)) and `path.join()` ([Lab 04](./lab_04_practice_path_and_os_core_modules_reference_guide.md)).

```javascript
const http = require("http");
const fs = require("fs");
const path = require("path");

// Reusable helper to avoid duplicating fs.readFile logic in every route
function serveTextFile(res, fileName) {
  const filePath = path.join(__dirname, fileName);

  fs.readFile(filePath, "utf8", (err, data) => {
    if (err) {
      res.writeHead(500, { "Content-Type": "text/plain" });
      res.end("Error loading file.");
      return;
    }
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  if (req.url === "/") {
    serveTextFile(res, "home-info.txt");
  } else if (req.url === "/help") {
    serveTextFile(res, "help-info.txt");
  } else {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("404 - Page Not Found");
  }
});

server.listen(3000, () => {
  console.log("File-serving HTTP server listening on port 3000");
});
```

> **Why call `res.end()` *inside* the `fs.readFile` callback?** Because `fs.readFile` is asynchronous! Calling `res.end()` outside the callback would send an empty response before Node finishes reading the file.

---

## 📝 Lab 07 Tasks Checklist & Hints

| # | Type | Practical Task | Key Concept / Hint to Apply |
| :--- | :--- | :--- | :--- |
| **1** | **A** | Create a `"Hello World"` web app using Node's `http` core module. | Use `http.createServer()`, `res.writeHead(200, ...)`, `res.end("Hello World")`, and `server.listen(3000)` (`Section 1`). |
| **2** | **B** | Create a web app with **5 pages** (e.g., `/`, `/about`, `/contact`, `/courses`, `/feedback`) using `http`. | Branch on `req.url` with `if / else if`, add HTML navigation links (`<a href="/about">`), and include a `404` `else` fallback (`Section 2`). |
| **3** | **C** | Create a web app that reads files like `about.txt`, `contact.txt`, etc. and displays them via `http`. | Create the `.txt` files first, write a helper function combining `path.join(__dirname, ...)` and `fs.readFile()`, and call `res.end(data)` inside the callback (`Section 3`). |

---

## 🧠 Self-Check Questions (Before Viva)

1. What happens in the browser if you forget to call `res.end()` inside `http.createServer()`?
2. Why do we write `res.writeHead(200, { "Content-Type": "text/html" })` when sending `<h1>Hello</h1>` instead of `"text/plain"`?
3. If `fs.readFile()` fails because `about.txt` is missing, why should the server send HTTP status `500` (or `404`) instead of crashing silently?
4. Why does writing `if / else if` chains for 20+ routes in raw `http` become hard to maintain? *(Hint: This exact pain point is why **ExpressJS** exists in Lab 08!)*
