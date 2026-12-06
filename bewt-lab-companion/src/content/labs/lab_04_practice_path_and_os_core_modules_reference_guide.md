# Lab 04: Practice `path` and `os` Core Modules — Student Reference Guide

> **How to use this guide:** This document explains Node.js built-in **`path`** and **`os`** core modules with visual diagrams, real-world analogies, generic syntax patterns, and task-by-task hints so you can solve **Lab 04** independently.

## 🎯 Learning Objectives

By the end of this lab, you should be able to:

* Import and use Node.js built-in core modules (`path` and `os`) without installing external npm packages.

* Inspect the current script's directory and file path using `__dirname` and `__filename`.

* Extract directory names, file names, and file extensions using `path` methods.

* Safely join, normalize, resolve, and validate file paths across different operating systems (Windows vs. Linux/macOS).

* Query system hardware, operating system metadata, memory usage, uptime, logged-in user info, CPU cores, and network interfaces using the `os` module.

## 💡 Real-Life Analogy: GPS Navigation & Vehicle Dashboard

Think of building cross-platform Node.js apps like **driving a smart delivery van across different countries**:

* **The `path` Module = Smart Cross-Border GPS:** Different countries have different road signs (Windows uses backslashes `\`, while Linux/macOS use forward slashes `/`). Hardcoding slashes manually breaks on other operating systems—the `path` module automatically translates, cleans up messy turns (`//`), and builds exact addresses regardless of the OS.

* **The `os` Module = The Vehicle's Digital Dashboard:** Before hauling heavy cargo (running memory-intensive tasks or spawning worker threads), a driver checks fuel levels (`os.freemem()`), engine cylinders (`os.cpus()`), trip timer (`os.uptime()`), and driver ID (`os.userInfo()`).

## 🗺️ Visual Diagrams

### Diagram 1: Anatomy of a File Path (`path` Module Methods)

```
Full File Path:  D:\Workspace\NodeLabs\server.js
                 ├────────────────────┤├───────┤
                 │                    │   │ │
   path.dirname() ┘                   │   │ └── path.extname()  --> ".js"
                                      │   └──── path.basename() --> "server.js"
                                      └──────── __filename      --> Full path

```

### Diagram 2: Relative Path vs. Absolute Path (`path.resolve`)

```
  Current Working Directory (process.cwd()):
  D:\Workspace\NodeLabs
         │
         ├── Relative Path:  "config/settings.json"   (starts from current folder)
         │         │
         │         ▼  path.resolve("config", "settings.json")
         │
         └── Absolute Path:  "D:\Workspace\NodeLabs\config\settings.json"
                             (starts from root drive / or C:\)

```

### Diagram 3: Unit Conversion for System Memory & Uptime (`os` Module)

```
  os.totalmem() / os.freemem()  ──► Returns BYTES
       │
       ├── ÷ 1024  ──► Kilobytes (KB)
       ├── ÷ 1024  ──► Megabytes (MB)
       └── ÷ 1024  ──► Gigabytes (GB)   [ Formula: bytes / (1024 ** 3) ]

  os.uptime()  ──► Returns SECONDS
       │
       └── ÷ 3600  ──► Hours            [ Formula: seconds / 3600 ]

```

## 📚 Concept Breakdown & Syntax Patterns

### 1. Importing Core Modules & Special Globals

Node.js includes built-in modules directly inside its runtime—no `npm install` is needed. In CommonJS (`.js`), every module also receives two special built-in variables:

* `__filename`: The **full absolute path** of the currently executing JavaScript file.

* `__dirname`: The **full absolute path** of the folder containing the currently executing JavaScript file.

#### Syntax Pattern

```
const path = require("path");
const os = require("os");

console.log("Current Folder:", __dirname);
console.log("Current File:", __filename);

```

### 2. Inspecting Path Parts (`dirname`, `basename`, `extname`)

* `path.dirname(p)`: Returns the parent directory portion of a path.

* `path.basename(p)`: Returns the final file name (including extension).

* `path.extname(p)`: Returns the file extension starting from the last `.` (e.g., `.js`, `.txt`).

#### Syntax Pattern

```
const path = require("path");

const sampleFile = "/projects/demo/report.pdf";

console.log("Directory:", path.dirname(sampleFile));   // "/projects/demo"
console.log("File Name:", path.basename(sampleFile));  // "report.pdf"
console.log("Extension:", path.extname(sampleFile));   // ".pdf"

```

### 3. Joining, Cleaning & Resolving Paths (`join`, `normalize`, `resolve`, `isAbsolute`)

| Method | Purpose | Example Behavior | 
| ----- | ----- | ----- | 
| **`path.join(...segments)`** | Joins path segments together using the OS-specific separator (`\` on Windows, `/` on POSIX). | `path.join("src", "utils", "helper.js")` $\rightarrow$ `src\utils\helper.js` | 
| **`path.normalize(p)`** | Cleans redundant slashes (`//`, `\\`) and resolves `.` (current) or `..` (parent) segments. | `path.normalize("a//b///c.txt")` $\rightarrow$ `a\b\c.txt` | 
| **`path.isAbsolute(p)`** | Checks if a path starts from a root (`/` or `C:\`). Returns `true` or `false`. | `path.isAbsolute("docs/readme.md")` $\rightarrow$ `false` | 
| **`path.resolve(...segments)`** | Resolves a sequence of segments into an **absolute path** starting from the current working directory. | `path.resolve("logs", "app.log")` $\rightarrow$ `D:\...\logs\app.log` | 

#### Syntax Pattern

```
const path = require("path");

// 1. Safely combine path segments
const joined = path.join("home", "student", "notes", "week1.md");
console.log("Joined:", joined);

// 2. Clean up messy slashes
const messy = "//data//archive////backup.zip";
console.log("Normalized:", path.normalize(messy));

// 3. Check absolute vs. relative
console.log(path.isAbsolute("/var/log"));      // true
console.log(path.isAbsolute("var/log"));       // false

// 4. Convert relative segments to an absolute path
const absoluteTarget = path.resolve("data", "records", "index.js");
console.log("Resolved:", absoluteTarget);

```

### 4. Operating System Metadata (`type`, `release`, `platform`, `arch`)

* `os.type()`: Operating system name (`"Windows_NT"`, `"Linux"`, `"Darwin"`).

* `os.release()`: OS kernel/build version string.

* `os.platform()`: Node.js platform identifier (`"win32"`, `"linux"`, `"darwin"`).

* `os.arch()`: CPU architecture (`"x64"`, `"arm64"`, etc.).

#### Syntax Pattern

```
const os = require("os");

console.log("OS Name:", os.type());
console.log("Release:", os.release());
console.log("Platform:", os.platform());
console.log("Architecture:", os.arch());

```

### 5. Memory, Uptime & User Details (`totalmem`, `freemem`, `uptime`, `userInfo`)

* `os.totalmem()` & `os.freemem()`: Return RAM sizes in **bytes**. Divide by $1024^3$ (or `1024 * 1024 * 1024`) and use `.toFixed(2)` to format cleanly in **GB**.

* `os.uptime()`: Returns system running time in **seconds**. Divide by `3600` to convert into **hours**.

* `os.userInfo()`: Returns an object describing the active OS user (`username`, `homedir`, `shell`, etc.).

#### Syntax Pattern

```
const os = require("os");

const bytesToGB = (bytes) => (bytes / (1024 ** 3)).toFixed(2);

console.log(`Total RAM: ${bytesToGB(os.totalmem())} GB`);
console.log(`Free RAM:  ${bytesToGB(os.freemem())} GB`);

const seconds = os.uptime();
const hours = (seconds / 3600).toFixed(2);
console.log(`Uptime: ${seconds} seconds (${hours} hours)`);

console.log("Logged-in User:", os.userInfo());

```

### 6. Hardware & Network Inspection (`cpus`, `networkInterfaces`)

* `os.cpus()`: Returns an **array of objects**—one object per logical CPU core.

  * `os.cpus().length` gives the **total number of cores**.

  * Each element has a `.model` property (e.g., `"12th Gen Intel(R) Core(TM) i5-1240P"`).

* `os.networkInterfaces()`: Returns an object mapping each network adapter name (e.g., `Wi-Fi`, `Ethernet`, `Loopback`) to an array of assigned IPv4/IPv6 addresses and MAC addresses.

#### Syntax Pattern

```
const os = require("os");

const cores = os.cpus();
console.log("Total CPU Cores:", cores.length);

cores.forEach((core, index) => {
  console.log(`Core ${index + 1} Model: ${core.model}`);
});

console.log("Network Interfaces:", os.networkInterfaces());

```

## 📝 Lab 04 Tasks Checklist & Hints

Use the concepts and patterns above to write each Node.js script in **Lab 04**:

| \# | Type | Practical Task | Key Module / Method Hint | 
| ----- | ----- | ----- | ----- | 
| **1** | **A** | Print directory name, file name, file extension, and full path of the code file. | Combine `__filename` with `path.dirname()`, `path.basename()`, and `path.extname()` (`Sections 1 & 2`). | 
| **2** | **A** | Join `"users"`, `"arjun"`, `"documents"`, `"project"` into a single path using `path.join()`. | Pass all four strings as separate arguments to `path.join(...)` (`Section 3`). | 
| **3** | **A** | Fix `"//folder//subfolder////file.txt"` using `path.normalize()` and print the clean path. | Pass the messy string directly to `path.normalize()` (`Section 3`). | 
| **4** | **A** | Check whether `inputPath1`, `inputPath2`, and `inputPath3` are absolute or relative paths. | Test each string with `path.isAbsolute()` and notice how Windows vs. POSIX root prefixes behave (`Section 3`). | 
| **5** | **A** | Convert `"folder"`, `"subfolder"`, `"app.js"` into an absolute path using `path.resolve()`. | Pass the three segments to `path.resolve(...)` and log the result (`Section 3`). | 
| **6** | **A** | Print OS name, release version, platform, and architecture. | Use `os.type()`, `os.release()`, `os.platform()`, and `os.arch()` (`Section 4`). | 
| **7** | **B** | Print total memory and free memory in GB. | Divide `os.totalmem()` and `os.freemem()` by `1024 * 1024 * 1024` (`Section 5`). | 
| **8** | **B** | Print details about the currently logged-in OS user. | Call `os.userInfo()` and inspect its returned object (`Section 5`). | 
| **9** | **B** | Print system uptime in seconds and in hours. | Call `os.uptime()` for seconds, then divide by `3600` for hours (`Section 5`). | 
| **10** | **B** | Print number of CPU cores, model name of each core, and network interface details. | Use `os.cpus().length`, loop over `os.cpus()` to print `.model`, and log `os.networkInterfaces()` (`Section 6`). | 

## 🧠 Self-Check Questions (Before Viva)

1. Why is `path.join("users", "arjun")` safer than manually writing `"users/" + "arjun"` or `"users\\" + "arjun"`?

2. What is the key difference between `path.join("a", "b")` and `path.resolve("a", "b")`?

3. When testing `path.isAbsolute("c://users/arjun")` vs. `path.isAbsolute("/users/arjun")` on Windows, why do **both** return `true`?

4. Why does `os.cpus()` return an **array** instead of a single object?