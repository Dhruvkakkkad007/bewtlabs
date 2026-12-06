# Lab 03: Practice NPM CLI Commands — Student Reference Guide

> **How to use this guide:** This document explains how **NPM (Node Package Manager)** works, including visual diagrams of local vs. global scopes, `package.json` anatomy, command syntax patterns, and hints so you can complete **Lab 03** independently.

---

## 🎯 Learning Objectives

By the end of this lab, you should be able to:

* Initialize a Node.js project interactively (`npm init`) and non-interactively (`npm init -y`).
* Install packages **locally** (for a specific project) and **globally** (as system-wide CLI tools).
* Install a **specific version** of a package and update outdated dependencies.
* Uninstall local and global packages cleanly.
* Reconstruct a project's `node_modules/` folder from an existing `package.json`.
* Inspect installed packages and understand every section of `package.json`.

---

## 💡 Real-Life Analogy: Cooking with a Recipe Card & Pantry

Think of building a Node.js application like **cooking a dish in a kitchen**:

* **NPM Registry (`npmjs.com`)** is a **giant supermarket** stocked with pre-made ingredients (libraries written by other developers).
* **`package.json`** is your **Recipe Card**—it lists the exact ingredients and quantities (package names and versions) your dish requires.
* **`node_modules/`** is your **Kitchen Counter**—where the actual bulky ingredients sit while you cook. You never mail someone your whole kitchen counter when sharing a recipe; you just send them the **Recipe Card (`package.json`)**, and they run `npm install` to stock their own counter!
* **Global Packages (`-g`)** are **shared kitchen appliances** (like a microwave or blender) installed once in the kitchen for *every* recipe to use, rather than placed inside one recipe bowl.

---

## 🗺️ Visual Diagrams

### Diagram 1: Local vs. Global Installation Scope

```text
                        [ NPM Registry (npmjs.com) ]
                                     │
                 ┌───────────────────┴───────────────────┐
                 │                                       │
       npm install <pkg>                       npm install -g <pkg>
        (Local Install)                          (Global Install)
                 │                                       │
                 ▼                                       ▼
   ┌───────────────────────────┐           ┌───────────────────────────┐
   │  Your Project Folder      │           │  System-Wide Global Folder  │
   │  (e.g., my-project/)      │           │  (Added to OS System PATH)│
   │  ├── package.json (logs)  │           └───────────────────────────┘
   │  ├── package-lock.json    │                         │
   │  └── node_modules/        │                         ▼
   │      └── <pkg>/           │             Usable as a CLI command
   └───────────────────────────┘             from ANY terminal folder!
```

### Diagram 2: Project Lifecycle (`init` → `install` → `share` → `restore`)

```text
  [1. Initialize]          [2. Add Packages]          [3. Share / Restore]
  npm init -y              npm install <pkg>          Delete node_modules/
       │                          │                   & run: npm install
       ▼                          ▼                          │
  Creates empty            Downloads to                      ▼
  package.json             node_modules/ &            Reads package.json
                           updates dependencies       & rebuilds node_modules/
```

---

## 📚 Concept Breakdown & Command Patterns

### 1. Project Initialization: `npm init` vs. `npm init -y`

Before installing local packages, a folder should have a `package.json` manifest file.

| Feature | `npm init` (Interactive) | `npm init -y` (Yes / Quick Flag) |
| :--- | :--- | :--- |
| **Behavior** | Prompts you step-by-step for package name, version, description, entry point (`index.js`), author, and license. | Skips all prompts and immediately generates `package.json` using default values (folder name, version `1.0.0`, etc.). |
| **When to use** | When customizing metadata for a new library or published package. | When quickly scaffolding a lab, prototype, or internal project. |

#### Command Pattern
```bash
# Create a directory and move into it
mkdir my-node-app
cd my-node-app

# Interactive setup
npm init

# OR instant default setup
npm init -y
```

---

### 2. Installing Packages (Local, Specific Version & Global)

* **Local Install:** Saves the package inside `./node_modules` and adds it under `"dependencies"` in `package.json`.
* **Exact Version Install (`@version`):** Pins a specific release instead of the latest version—useful when testing compatibility or upgrading later.
* **Global Install (`-g`):** Installs CLI utilities (like `nodemon`, `typescript`, or `@nestjs/cli`) system-wide so you can run them directly in the terminal.

#### Command Pattern
```bash
# Install latest version locally
npm install <package-name>

# Install an exact version locally
npm install <package-name>@<version>
# Example: npm install chalk@4.1.2

# Install a CLI tool globally (-g)
npm install -g <tool-name>
```

---

### 3. Updating, Listing & Uninstalling Packages

* **Listing (`npm list`):** Displays the dependency tree installed in the current project. Add `--depth=0` to see only top-level packages without nested sub-dependencies.
* **Updating (`npm update`):** Upgrades packages to newer compatible versions allowed by SemVer (`^` / `~`) in `package.json` (or install `@latest` to jump across major versions).
* **Uninstalling (`npm uninstall`):** Removes the package from `node_modules/` and cleans its entry from `package.json`. Add `-g` to remove a global package.

#### Command Pattern
```bash
# List top-level local packages cleanly
npm list --depth=0

# List globally installed packages
npm list -g --depth=0

# Update a local package (or install latest major release)
npm update <package-name>
npm install <package-name>@latest

# Uninstall one or more local packages
npm uninstall <pkg1> <pkg2>

# Uninstall a global package
npm uninstall -g <tool-name>
```

---

### 4. Reinstalling Multiple Packages from `package.json`

When you download a teammate's repository or delete `node_modules/` to save disk space, `package.json` still remembers every required dependency. Running `npm install` with **no package name** reads `package.json` (and `package-lock.json`) and installs all listed packages automatically.

```bash
# Restores all dependencies listed in package.json
npm install
```

---

### 5. Anatomy of `package.json` (Visual Diagram & Key Fields)

```json
{
  "name": "sample-project",          // 1. Project identifier (lowercase, no spaces)
  "version": "1.0.0",                // 2. Semantic Version: MAJOR.MINOR.PATCH
  "description": "Demo Node app",    // 3. Short summary of the project
  "main": "index.js",                // 4. Entry-point file when imported
  "scripts": {                       // 5. Custom terminal shortcuts (npm run <key>)
    "start": "node index.js",
    "dev": "nodemon index.js"
  },
  "keywords": ["node", "npm"],       // 6. Search tags for npm registry
  "author": "Student Name",          // 7. Creator information
  "license": "ISC",                  // 8. Usage permissions (ISC, MIT, etc.)
  "dependencies": {                  // 9. Packages needed in production
    "dotenv": "^16.4.5"
  },
  "devDependencies": {               // 10. Packages needed only during development/testing
    "jest": "^29.7.0"
  }
}
```

#### Understanding Semantic Versioning (`^1.4.2`)
```text
        ^  1  .  4  .  2
        │  │     │     │
        │  │     │     └── PATCH: Bug fixes (backwards-compatible)
        │  │     └──────── MINOR: New features (backwards-compatible)
        │  └────────────── MAJOR: Breaking changes
        └───────────────── Caret (^): Allows automatic MINOR & PATCH updates
```

---

## 📝 Lab 03 Tasks Checklist & Hints

Use the commands and diagrams above to complete each practical task in **Lab 03**:

| # | Type | Practical Task | Key Command / Hint to Apply |
| :--- | :--- | :--- | :--- |
| **1** | **A** | Create a new folder `npm-lab-1` and initialize a Node project using npm. | Use `mkdir npm-lab-1`, `cd npm-lab-1`, and initialize with `npm init` or `npm init -y` (`Section 1`). |
| **2** | **A** | Compare the difference between `npm init` and `npm init -y`. | Explain interactive step-by-step prompts vs. automatic default generation (`Section 1`). |
| **3** | **A** | Install the package named `"cors"` using npm. | Run local install inside `npm-lab-1` and check `package.json` (`Section 2`). |
| **4** | **A** | Install the package named `"nodemon"` globally using npm. | Use the `-g` flag so `nodemon` is available system-wide (`Section 2`). |
| **5** | **A** | Install the package named `"express"` with version `"4.21.1"` locally. | Append `@4.21.1` to the package name during local install (`Section 2`). |
| **6** | **B** | Update the previously installed old version of `express`. | Check `package.json` before and after running `npm update express` or `npm install express@latest` (`Section 3`). |
| **7** | **A** | Uninstall all the packages that are locally installed in this lab. | Pass both local package names (`cors` and `express`) to `npm uninstall` and verify `dependencies` in `package.json` (`Section 3`). |
| **8** | **A** | Uninstall globally installed `"nodemon"` package. | Remember to include the `-g` flag when uninstalling a global tool (`Section 3`). |
| **9** | **A** | Practice installing multiple packages using `package.json`. | Add/keep multiple packages in `package.json`, delete `node_modules/`, and run `npm install` with no arguments (`Section 4`). |
| **10** | **B** | Write a detailed note on `package.json`. | Cover metadata fields (`name`, `version`, `main`), `scripts`, `dependencies` vs. `devDependencies`, and SemVer (`Section 5`). |
| **11** | **A** | List all local packages. | Use `npm list --depth=0` inside your project folder to inspect installed packages cleanly (`Section 3`). |

---

## 🧠 Self-Check Questions (Before Viva)

1. Why should `node_modules/` be excluded from Git / zip submissions while `package.json` and `package-lock.json` must always be kept?
2. What is the difference between `"dependencies"` and `"devDependencies"` in `package.json`?
3. If you installed `nodemon` globally (`-g`), why does running `npm uninstall nodemon` (without `-g`) fail to remove it?
4. What do the three numbers in version `4.21.1` represent according to Semantic Versioning?