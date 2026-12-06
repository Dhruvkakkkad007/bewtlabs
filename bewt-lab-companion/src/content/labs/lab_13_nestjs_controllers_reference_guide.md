# Lab 13: Controllers in NestJS — Student Reference Guide

> **How to use this guide:** This document introduces **NestJS**—a progressive TypeScript backend framework built on top of Express—and explains how **Controllers** organize HTTP routes using clean decorators. Study the generic `BookController` examples below to implement your **Lab 13** controllers independently.

---

## 🎯 Learning Objectives

By the end of this lab, you should be able to:

* Install the **Nest CLI** and create a new NestJS project.
* Explain the role of a **Controller** and how **TypeScript Decorators** (`@Controller`, `@Get`, `@Post`, `@Put`, `@Delete`) map URLs to class methods.
* Generate controllers quickly using the Nest CLI (`nest g controller`).
* Build full CRUD method skeletons (`findAll`, `findOne`, `insert`, `update`, `delete`) inside a controller.
* Register multiple controllers cleanly in `app.module.ts`.

---

## 💡 Real-Life Analogy: Airport Information Counters

Imagine an Express app with 50 routes as one giant desk handling everything. **NestJS** organizes that chaos into dedicated **department counters**:

* **`@Controller('books')`** is the **Book Counter**—any visitor asking for `/books` or `/books/5` gets routed straight here.
* **`@Controller('courses')`** is the **Course Counter**—handling `/courses` requests.
* **Method Decorators (`@Get()`, `@Post()`, `@Put()`, `@Delete()`)** are the **service windows** at that counter—each window handles one specific HTTP verb.

---

## 🗺️ Visual Diagram: NestJS Request Flow & Folder Structure

```text
  HTTP Request: GET /books/42
         │
         ▼
  [ AppModule ] (app.module.ts) ──► Registers all Controllers
         │
         ▼
  [ @Controller('books') ]      ──► Matches prefix "/books"
         │
         ▼
  [ @Get(':id') ] findOne()     ──► Matches "/42", extracts id = "42", returns response
```

```text
  my-nest-app/
  ├── src/
  │   ├── app.module.ts        ◄── Root module (controllers array!)
  │   ├── app.controller.ts    ◄── Default "/" controller
  │   └── main.ts              ◄── Entry point (starts server on port 3000)
  └── package.json
```

---

## 📚 Concept Breakdown & Syntax Patterns

### 1. NestJS Project Setup & CLI Commands

Install the NestJS CLI globally once, create a project, and start the dev server:

```bash
npm install -g @nestjs/cli
nest new my-nest-app
cd my-nest-app
npm run start:dev
```

Generate a new controller (automatically creates the `.controller.ts` file and registers it in `app.module.ts`!):

```bash
# Generates src/book/book.controller.ts (use --no-spec to skip test file for now)
nest generate controller book
# Shortcut:
nest g co book --no-spec
```

---

### 2. Creating a Basic Controller (`@Controller` & `@Get`)

In NestJS, a controller is simply a **TypeScript class** marked with `@Controller('route-prefix')`. Unlike Express where you call `res.send()`, NestJS automatically sends whatever string, object, or array your method `return`s!

```typescript
import { Controller, Get } from '@nestjs/common';

@Controller('greeting') // Base URL: http://localhost:3000/greeting
export class GreetingController {
  @Get() // Handles GET /greeting
  sayHello(): string {
    return 'Hello from NestJS Controller!';
  }

  @Get('morning') // Handles GET /greeting/morning
  sayMorning(): string {
    return 'Good Morning!';
  }
}
```

---

### 3. Mapping All CRUD HTTP Methods in a Controller

| HTTP Request | NestJS Decorator | Typical Method Name | Parameter Decorators |
| :--- | :--- | :--- | :--- |
| `GET /items` | `@Get()` | `findAll()` | — |
| `GET /items/:id` | `@Get(':id')` | `findOne(@Param('id') id)` | `@Param('id')` |
| `POST /items` | `@Post()` | `insert(@Body() body)` | `@Body()` |
| `PUT /items/:id` | `@Put(':id')` | `update(@Param('id') id)` | `@Param('id')`, `@Body()` |
| `DELETE /items/:id` | `@Delete(':id')` | `delete(@Param('id') id)` | `@Param('id')` |

```typescript
import { Controller, Get, Post, Put, Delete, Param } from '@nestjs/common';

@Controller('book')
export class BookController {
  @Get()
  findAll(): string {
    return 'Returning all books';
  }

  @Get(':id')
  findOne(@Param('id') id: string): string {
    return `Returning book with ID: ${id}`;
  }

  @Post()
  insert(): string {
    return 'Book inserted successfully';
  }

  @Put(':id')
  update(@Param('id') id: string): string {
    return `Book ${id} updated successfully`;
  }

  @Delete(':id')
  delete(@Param('id') id: string): string {
    return `Book ${id} deleted successfully`;
  }
}
```

---

### 4. Registering Multiple Controllers in `AppModule`

If you create controllers manually instead of using `nest g co`, make sure every controller class is listed inside `controllers: [...]` in `src/app.module.ts`, or NestJS will ignore its routes (`404 Not Found`):

```typescript
import { Module } from '@nestjs/common';
import { BookController } from './book/book.controller';
import { AuthorController } from './author/author.controller';
import { PublisherController } from './publisher/publisher.controller';

@Module({
  controllers: [BookController, AuthorController, PublisherController],
})
export class AppModule {}
```

---

## 📝 Lab 13 Tasks Checklist & Hints

| # | Type | Practical Task | Key Concept / Hint to Apply |
| :--- | :--- | :--- | :--- |
| **1** | **A** | Create a `student` controller with a `helloWorld` method returning `"hello world"`. | Run `nest g co student`, decorate the class with `@Controller('student')`, and add `@Get()` above `helloWorld()` (`Sections 1 & 2`). |
| **2** | **A** | Create a `student` controller with `findAll`, `findOne`, `insert`, `update`, and `delete` methods using relevant HTTP methods. | Map `@Get()`, `@Get(':id')`, `@Post()`, `@Put(':id')` (or `@Patch(':id')`), and `@Delete(':id')` (`Section 3`). Test `POST`/`PUT`/`DELETE` in Postman or Thunder Client. |
| **3** | **C** | Create **3 different controllers** (e.g., `faculty`, `course`, `library`) with all five CRUD methods. | Generate 3 controllers via `nest g co <name>` and verify all three appear in `app.module.ts` (`Section 4`). |

---

## 🧠 Self-Check Questions (Before Viva)

1. In NestJS, how does `@Controller('student')` affect the URL of a method decorated with `@Get('all')`?
2. Why don't we need to call `res.send()` inside a standard NestJS controller method?
3. If you create a new controller file manually and get `404 Cannot GET /...`, what did you probably forget in `app.module.ts`?
4. What does `nest g co <name>` do automatically that manual file creation does not?
