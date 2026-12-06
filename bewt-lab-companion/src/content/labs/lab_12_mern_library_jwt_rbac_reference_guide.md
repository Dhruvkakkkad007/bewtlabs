# Lab 12: MERN Stack Mini Project (JWT Authentication & RBAC) — Student Reference Guide

> **How to use this guide:** This document breaks down the architecture of a full-stack **MERN (MongoDB, Express, React, Node.js)** application secured with **JWT (JSON Web Tokens)** and **RBAC (Role-Based Access Control)**. Study the generic portal example below to design and implement your **Library Management System** in Lab 12.

---

## 🎯 Learning Objectives

By the end of this lab, you should be able to:

* Structure a Mongoose `User` model with `enum` roles and hashed passwords (`bcryptjs`).
* Implement **Authentication** (`/register`, `/login`, `/profile`) using **JWT**.
* Implement **RBAC Authorization** middleware separating privileged roles (e.g., `faculty`) from standard users (`student`).
* Enforce **self-only access** so standard users can read/update only their own records.
* Consume protected REST APIs from a **ReactJS** frontend using `Authorization: Bearer <token>`.

---

## 💡 Real-Life Analogy: University Building ID Card & Permissions

* **Authentication (`POST /login` + JWT) = Getting Your Campus Smart Card:** You show your username and password once at the security desk. They verify it and hand you a tamper-proof **Smart Card (JWT)** stamped with your email and role. On every future request, you simply flash the card (`Authorization: Bearer <token>`).
* **Authorization / RBAC = Door Access Rules:**
  * A **Faculty** card unlocks the main office (can Create, Read, Update, and Delete *any* user).
  * A **Student** card only opens *their own* locker (can Read/Update only where `loggedInEmail === targetEmail`).

---

## 🗺️ Visual Diagram: JWT + RBAC Request Pipeline

```text
  [ React Frontend ]
    Sends: Header "Authorization: Bearer <JWT_TOKEN>"
          │
          ▼
  [ 1. Auth Middleware (verifyToken) ]
    Decodes token via jwt.verify() ──► Invalid/Missing? ──► 401 Unauthorized
          │ (Valid: attaches req.user = { id, email, role })
          ▼
  [ 2. RBAC Middleware (checkRole / checkSelf) ]
    Faculty? ──► Full CRUD allowed
    Student? ──► Only GET/PUT on own email ──► Mismatch? ──► 403 Forbidden
          │
          ▼
  [ 3. Controller & MongoDB ]
```

---

## 📚 Concept Breakdown & Syntax Patterns

### 1. Required Packages & Environment Secrets

Install backend security & cross-origin packages:

```bash
npm install express mongoose cors bcryptjs jsonwebtoken dotenv
```

* **`bcryptjs`**: One-way hashes passwords before storing them in MongoDB (never store plain-text passwords!).
* **`jsonwebtoken`**: Signs and verifies encrypted JWT tokens using a secret key (`process.env.JWT_SECRET`).
* **`cors`**: Allows your React app (e.g., `http://localhost:5173` or `3001`) to call your Express API (`http://localhost:3000`).

---

### 2. Mongoose Model with Role `enum` & Password Hashing

Use `enum` to restrict roles to valid strings only:

```javascript
// Generic Member model example
const memberSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["member", "admin"], default: "member" },
  department: { type: String, required: true }
});
```

Hash password on registration and compare on login:

```javascript
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// During registration:
const hashedPassword = await bcrypt.hash(req.body.password, 10);

// During login:
const isMatch = await bcrypt.compare(req.body.password, user.password);
if (!isMatch) return res.status(401).json({ message: "Invalid credentials" });

// Sign JWT containing user identity & role (expires in 1 day)
const token = jwt.sign(
  { id: user._id, email: user.email, role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: "1d" }
);
```

---

### 3. Authentication & RBAC Middleware

Split security into two reusable middleware functions:

```javascript
// 1. Authentication: Who are you?
function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization; // "Bearer <token>"
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) return res.status(401).json({ message: "Token missing" });

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    res.status(403).json({ message: "Invalid or expired token" });
  }
}

// 2. RBAC Authorization: Are you allowed to do this?
function allowRoles(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Access denied for your role" });
    }
    next();
  };
}

// 3. Admin OR Self-only check (e.g., for GET/PUT by :email)
function allowAdminOrSelf(req, res, next) {
  if (req.user.role === "admin" || req.user.email === req.params.email) {
    return next();
  }
  return res.status(403).json({ message: "You can only access your own record" });
}
```

---

### 4. Consuming Protected Endpoints in ReactJS

In React, save the JWT after login and attach it to future `fetch` (or `axios`) requests:

```javascript
// Example React API call with JWT Bearer header
const token = localStorage.getItem("token");

const response = await fetch("http://localhost:3000/api/profile", {
  method: "GET",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`
  }
});
const profileData = await response.json();
```

---

## 📝 Lab 12 Project Checklist & Hints

| Component | Requirement / Endpoint | Key Implementation Hint |
| :--- | :--- | :--- |
| **User Model** | `name`, `email`, `password`, `role` (`['student', 'faculty']`), `branch` | Set `unique: true` on `email` and `enum: ['student', 'faculty']` on `role` (`Section 2`). |
| **Auth APIs** | `POST /api/register`, `POST /api/login`, `GET /api/profile` | Hash passwords with `bcrypt.hash()`, return JWT on login, and protect `/api/profile` with `verifyToken` (`Sections 2 & 3`). |
| **Faculty RBAC** | `POST /api/users`, `GET /api/users`, `DELETE /api/users/:email` | Chain `verifyToken` + `allowRoles("faculty")` so students receive `403 Forbidden` (`Section 3`). |
| **Student RBAC** | `GET /api/users/:email`, `PUT /api/users/:email` | Allow if `req.user.role === "faculty"` **OR** `req.user.email === req.params.email` (prevent students from changing their own `role` to `"faculty"`!) (`Section 3`). |
| **React UI** | Login, Register, Profile & Role-based Dashboard | Store token & role in state/`localStorage`, attach `Authorization: Bearer ...`, and hide Create/Delete buttons for students (`Section 4`). |

---

## 🧠 Self-Check Questions (Before Viva)

1. What is the difference between **Authentication (`401`)** and **Authorization (`403`)**?
2. Why should we exclude the `password` field when returning user data from `/api/profile` or `/api/users`? *(Hint: `.select("-password")` in Mongoose)*
3. If a student sends `PUT /api/users/student@mail.com` with `{ "role": "faculty" }` in the body, how do you prevent privilege escalation?
4. Why is `app.use(cors())` required when connecting a React frontend to an Express backend running on different ports?
