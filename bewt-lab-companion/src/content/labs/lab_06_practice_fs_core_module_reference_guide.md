# Lab 06: Practice `fs` (File System) Core Module — Student Reference Guide

> **How to use this guide:** This document introduces the Node.js **`fs` (File System)** core module with analogies, visual execution diagrams, generic syntax examples, and task-by-task hints. Read each section before coding so you can solve **Lab 06** independently.

---

## 🎯 Learning Objectives

By the end of this lab, you should be able to:

* Read files **asynchronously** (`fs.readFile`) and **synchronously** (`fs.readFileSync`) and explain how their execution order differs.
* Create, overwrite, and append content to files (`fs.writeFile`, `fs.appendFile`).
* Copy and delete files safely (`fs.copyFile`, `fs.unlink`).
* Create folders, list directory contents, and verify file existence (`fs.mkdir`, `fs.readdir`, `fs.existsSync`).
* Monitor real-time file modifications using `fs.watch()`.

---

## 💡 Real-Life Analogy: Ordering at a Café vs. Vending Machine

Think of **Asynchronous (`readFile`)** vs. **Synchronous (`readFileSync`)** file operations like getting coffee:

* **Synchronous (`readFileSync`) = Single-Lane Vending Machine:** You press a button and **stand completely frozen** waiting until the cup drops. Nobody behind you can do anything until your task finishes (blocking).
* **Asynchronous (`readFile`) = Café Counter with a Token:** You place your order, receive a buzzer (**callback**), and step aside so the cashier can serve other customers immediately. When your coffee is ready, the buzzer rings and your callback runs (non-blocking).

---

## 🗺️ Visual Diagram: Sync vs. Async Execution Flow

```text
  SYNCHRONOUS (Blocking)               ASYNCHRONOUS (Non-Blocking)
  ──────────────────────               ───────────────────────────
  console.log("1. Start");             console.log("1. Start");
        │                                    │
        ▼                                    ▼
  fs.readFileSync(...) ◄── WAITS!      fs.readFile(..., callback) ──► Sent to OS/Libuv
        │                  (Blocked)         │                        (Runs in background)
        ▼                                    ▼
  console.log("2. File Data");         console.log("3. End");      ◄── Runs IMMEDIATELY!
        │                                    │
        ▼                                    ▼ (When disk read finishes)
  console.log("3. End");               callback logs "2. File Data"
```

---

## 📚 Concept Breakdown & Syntax Patterns

### 1. Reading Files: Asynchronous vs. Synchronous

Always pass `"utf8"` as the encoding; otherwise Node.js returns raw binary **Buffer** bytes (e.g., `<Buffer 48 65 6c ...>`).

```javascript
const fs = require("fs");
const path = require("path");

const samplePath = path.join(__dirname, "sample.txt");

// 1. Asynchronous Read (Non-blocking, error-first callback)
console.log("Before async read");
fs.readFile(samplePath, "utf8", (err, content) => {
  if (err) {
    console.error("Read failed:", err.message);
    return;
  }
  console.log("Async Content:", content);
});
console.log("After async read (prints BEFORE file content!)");

// 2. Synchronous Read (Blocking, uses try...catch for errors)
try {
  const syncContent = fs.readFileSync(samplePath, "utf8");
  console.log("Sync Content:", syncContent);
} catch (err) {
  console.error("Sync read failed:", err.message);
}
```

---

### 2. Writing & Appending Files (`writeFile`, `appendFile`)

| Method | Behavior When File Exists | Behavior When File Missing |
| :--- | :--- | :--- |
| **`fs.writeFile()`** | **Overwrites** the entire previous content | Creates a brand-new file |
| **`fs.appendFile()`** | **Adds** new text to the end of the file | Creates a brand-new file |

```javascript
const fs = require("fs");

// Overwrites or creates notes.txt
fs.writeFile("notes.txt", "Line 1: Initial entry\n", (err) => {
  if (err) return console.error("Write error:", err.message);
  console.log("File written successfully!");
});

// Adds content to the end without erasing Line 1
fs.appendFile("notes.txt", "Line 2: Added later\n", (err) => {
  if (err) return console.error("Append error:", err.message);
  console.log("Text appended successfully!");
});
```

> **Teaching Tip:** If you call `writeFile` and `appendFile` back-to-back asynchronously without chaining them, `appendFile` might finish before `writeFile`. Place `appendFile` inside `writeFile`'s callback (or run separate scripts) to guarantee order!

---

### 3. Copying, Deleting & Checking Existence (`copyFile`, `unlink`, `existsSync`)

```javascript
const fs = require("fs");

// Check existence synchronously (returns true or false)
if (fs.existsSync("settings.json")) {
  console.log("settings.json found!");
} else {
  console.log("settings.json does not exist.");
}

// Copy a file to a new destination
fs.copyFile("original.txt", "duplicate.txt", (err) => {
  if (err) return console.error("Copy error:", err.message);
  console.log("File copied successfully!");
});

// Delete a file permanently
fs.unlink("old-draft.txt", (err) => {
  if (err) return console.error("Delete error:", err.message);
  console.log("File deleted successfully!");
});
```

---

### 4. Working with Directories (`mkdir`, `readdir`)

* `fs.mkdir(folderPath, callback)`: Creates a new directory. If it already exists, `err.code` equals `"EEXIST"`.
* `fs.readdir(folderPath, callback)`: Returns an **array of filenames** inside the directory—iterate through it using `forEach()` or `for...of` ([Lab 02](./lab_02_revision_of_es6_reference_guide.md)).

```javascript
const fs = require("fs");

// Create a folder and handle "already exists" cleanly
fs.mkdir("logs", (err) => {
  if (err) {
    if (err.code === "EEXIST") {
      console.log("Folder 'logs' already exists!");
    } else {
      console.error("Error creating folder:", err.message);
    }
    return;
  }
  console.log("Folder 'logs' created!");
});

// List all files inside a folder one by one
fs.readdir("logs", (err, files) => {
  if (err) return console.error("Unable to read folder:", err.message);
  files.forEach((fileName, index) => {
    console.log(`${index + 1}. ${fileName}`);
  });
});
```

---

### 5. Watching Files for Changes (`fs.watch`)

`fs.watch()` monitors a file or folder and triggers a callback whenever the OS reports a modification (`"change"` or `"rename"`). Notice it works just like an event listener ([Lab 05](./lab_05_core_modules_child_process_url_events.md)) and keeps the Node process running until you stop it with `Ctrl + C`.

```javascript
const fs = require("fs");

console.log("Watching demo.txt for edits... (Press Ctrl+C to stop)");

fs.watch("demo.txt", (eventType, filename) => {
  if (eventType === "change") {
    console.log(`Detected change in: ${filename}`);
  }
});
```

---

## 📝 Lab 06 Tasks Checklist & Hints

| # | Type | Practical Task | Key Concept / Hint to Apply |
| :--- | :--- | :--- | :--- |
| **1** | **A** | Read `data.txt` asynchronously using `fs.readFile()` and print its content. | Create `data.txt` first, pass `"utf8"`, and handle `(err, data)` (`Section 1`). |
| **2** | **A** | Read `info.txt` using `fs.readFileSync()` and compare execution with async. | Log messages before and after both calls to observe blocking vs. non-blocking order (`Section 1`). |
| **3** | **A** | Write text into a file named `output.txt`. | Use `fs.writeFile("output.txt", ...)` (`Section 2`). |
| **4** | **A** | Append text into `output.txt`. | Use `fs.appendFile("output.txt", ...)` so existing text stays intact (`Section 2`). |
| **5** | **B** | Delete `temp.txt` using `fs.unlink()` and display success or error. | Create `temp.txt` first, test deletion, then run again to verify the error message (`Section 3`). |
| **6** | **B** | Create folder `my-data` using `fs.mkdir()` and handle if it already exists. | Check `err.code === "EEXIST"` inside the callback to print a friendly message (`Section 4`). |
| **7** | **B** | List all files in `documents/` using `fs.readdir()` one by one. | Create `documents/` with sample files and loop over `files` with `.forEach()` (`Section 4`). |
| **8** | **C** | Copy `source.txt` to `backup.txt` using `fs.copyFile()`. | Ensure `source.txt` exists, then call `fs.copyFile(src, dest, cb)` (`Section 3`). |
| **9** | **B** | Check if `config.json` exists in the current directory using `fs.existsSync()`. | Store the boolean result of `fs.existsSync("config.json")` and print it (`Section 3`). |
| **10** | **C** | Monitor `watchme.txt` with `fs.watch()` and print `"File Changed"` on edits. | Run the script, edit and save `watchme.txt` in VS Code, and check the terminal (`Section 5`). |

---

## 🧠 Self-Check Questions (Before Viva)

1. Why does `fs.readFile("data.txt", cb)` print `<Buffer ...>` if you omit `"utf8"`?
2. Why does `console.log("Done")` placed *after* `fs.readFile()` run *before* the file content is printed, whereas with `fs.readFileSync()` it runs *after*?
3. What is the difference between `fs.writeFile()` and `fs.appendFile()` when the target file already contains text?
4. Why is `fs.existsSync()` synchronous while `fs.unlink()` and `fs.mkdir()` use callbacks?
