# Lab 14: Routing in NestJS (Decorators, Wildcards & Parameters) — Student Reference Guide

> **How to use this guide:** This document explains NestJS's advanced routing decorators—`@All()`, `@HttpCode()`, `@Redirect()`, `@Header()`, route wildcards, and `@Param()`—along with the logic for range calculations and pagination records. Study the generic patterns below to solve **Lab 14** independently.

---

## 🎯 Learning Objectives

By the end of this lab, you should be able to:

* Handle **any** HTTP method on a route using `@All()` and inspect `req.method` via `@Req()`.
* Customize response HTTP status codes using `@HttpCode()`.
* Redirect requests to another URL using `@Redirect()`.
* Attach custom HTTP response headers using `@Header()`.
* Match flexible URL patterns using **Route Wildcards**.
* Extract single and multiple **Route Parameters** (`@Param()`) to implement numeric logic and record-range pagination.

---

## 💡 Real-Life Analogy: Smart Mailroom Routing Rules

Think of NestJS route decorators as **stickers placed on an office mailroom door**:

* **`@All()`** → *"Accept letters, parcels, OR couriers (GET, POST, PUT, DELETE) at this window!"*
* **`@HttpCode(201)`** → *"Stamp every reply from this desk with status code 201."*
* **`@Redirect('https://...')`** → *"Forward visitors from this old door straight to the new address."*
* **`@Header('X-Custom', 'val')`** → *"Attach an extra sticky note to the outgoing envelope."*

---

## 📚 Concept Breakdown & Syntax Patterns

### 1. Handling Any HTTP Method (`@All` & `@Req`)

`@All()` matches **GET, POST, PUT, DELETE, PATCH**, etc. on the same route path. Use `@Req()` (imported from `@nestjs/common` and typed with `Request` from `express`) to read which HTTP method was sent.

```typescript
import { All, Controller, Req } from '@nestjs/common';
import type { Request } from 'express';

@Controller('portal')
export class PortalController {
  @All()
  handleAnyMethod(@Req() req: Request) {
    return {
      message: `Handled ${req.method} request successfully`,
    };
  }
}
```

---

### 2. Custom Status Code, Redirect & Headers (`@HttpCode`, `@Redirect`, `@Header`)

| Decorator | Purpose | Default Behavior Without It |
| :--- | :--- | :--- |
| **`@HttpCode(code)`** | Forces a specific HTTP status code (e.g., `201`, `202`, `204`) | `200` for GET/PUT/DELETE, `201` for POST |
| **`@Redirect(url, status)`** | Redirects browser/client to another internal or external URL | Returns normal response body (no redirect) |
| **`@Header(name, value)`** | Adds a custom HTTP response header | Only standard Express/Nest headers sent |

```typescript
import { Controller, Get, Post, HttpCode, Redirect, Header } from '@nestjs/common';

@Controller('demo')
export class DemoController {
  // Custom status code (e.g., returning 202 Accepted)
  @Post('submit')
  @HttpCode(202)
  submitForm(): string {
    return 'Submission accepted for processing';
  }

  // Redirects GET /demo/docs -> NestJS official docs (302 temporary or 301 permanent)
  @Get('docs')
  @Redirect('https://docs.nestjs.com', 302)
  goToDocs() {}

  // Attaches a custom response header
  @Get('custom-header')
  @Header('Cache-Control', 'no-store')
  @Header('X-App-Version', '1.0')
  getWithHeader(): string {
    return 'Check the Response Headers tab in Postman or DevTools!';
  }
}
```

---

### 3. Route Wildcards

Wildcards match dynamic or partial URL patterns using `*`:
* **NestJS v10 (Express v4):** `@Get('item*end')` matches `/item123end`, `/item_xyz_end`, etc.
* **NestJS v11+ (Express v5):** Named wildcards are required, such as `@Get('files/*path')` (matches `/files/a`, `/files/a/b.png`).

```typescript
// Example wildcard route (NestJS v10 style)
@Get('ab*yz')
wildcardMatch(): string {
  return 'Matched a wildcard route!';
}
```

> **Teaching Tip:** If students install the latest NestJS v11 and `@Get('ab*cd')` throws a `PathError` at startup, explain that Express v5 requires a named parameter after `*` (for example `@Get('ab/*rest')` or `@Get('*splat')`).

---

### 4. Route Parameters (`@Param`) & Numeric Logic

Values captured by `@Param()` arrive as **strings**. Always convert them with `Number()` before performing math or loops!

```typescript
import { Controller, Get, Param } from '@nestjs/common';

@Controller('math')
export class MathController {
  // 1. Single Route Parameter: GET /math/item/25
  @Get('item/:itemId')
  showItem(@Param('itemId') itemId: string): string {
    return `Received Item ID: ${itemId}`;
  }

  // 2. Two Route Parameters: GET /math/evens/1/10
  @Get('evens/:from/:to')
  getEvens(@Param('from') from: string, @Param('to') to: string) {
    const start = Number(from);
    const end = Number(to);
    const result: number[] = [];

    for (let num = start; num <= end; num++) {
      if (num % 2 === 0) result.push(num);
    }
    return { start, end, evens: result };
  }

  // 3. Record Range Pagination (Example: 10 records per page)
  // Page 1 -> 1..10, Page 2 -> 11..20
  @Get('records/:page')
  getRecordRange(@Param('page') page: string) {
    const pageNum = Number(page);
    const perPage = 10;
    const startRecord = (pageNum - 1) * perPage + 1;
    const endRecord = pageNum * perPage;

    return { page: pageNum, startRecord, endRecord };
  }
}
```

#### Quick Hint for Prime Numbers (Task 6B)
A prime number is an integer `> 1` divisible only by `1` and itself. Write a small helper `isPrime(n: number): boolean` checking divisors from `2` up to `Math.sqrt(n)`—if `n % i === 0`, return `false`.

---

## 📝 Lab 14 Tasks Checklist & Hints

| # | Type | Practical Task | Key Concept / Hint to Apply |
| :--- | :--- | :--- | :--- |
| **1** | **A** | Demonstrate `@All()` decorator (e.g., `/college` showing the HTTP method used). | Use `@All()` with `@Req() req: Request` and return `{ message: \`Request received using \${req.method} method\` }` (`Section 1`). |
| **2** | **A** | Demonstrate `@HttpCode()` on `POST /login` returning `201` `"Student created succesfully"`. | Stack `@Post('login')` and `@HttpCode(201)` above the handler (`Section 2`). |
| **3** | **A** | Demonstrate `@Redirect()` decorator. | Apply `@Redirect('https://...', 302)` on a `@Get()` method (`Section 2`). |
| **4** | **A** | Demonstrate `@Header()` decorator. | Add `@Header('Key', 'Value')` and inspect the **Headers** tab in Postman/DevTools (`Section 2`). |
| **5** | **A** | Demonstrate Route Wildcards. | Test wildcard routing (remember Nest v10 `'ab*cd'` vs. Nest v11 `'ab/*path'`) (`Section 3`). |
| **6** | **A, B, C** | Demonstrate Route Parameters: **(A)** print `id`; **(B)** prime numbers between `start` and `end`; **(C)** `pageNo` start/end record with **5 records per page**. | Convert `@Param()` strings using `Number()`, use a helper `isPrime()` for `(B)`, and compute `(pageNo - 1) * 5 + 1` to `pageNo * 5` for `(C)` (`Section 4`). |

---

## 🧠 Self-Check Questions (Before Viva)

1. Why do we pass `req` with `@Req()` inside an `@All()` route handler?
2. What is the difference between HTTP redirect status codes `301` and `302`?
3. If `pageNo = 3` and there are **5 records per page**, what are the `startRecord` and `endRecord` values?
4. Why must `@Get(':id')` be placed **after** static routes like `@Get('login')` or `@Get('docs')` inside the same controller?
