# Lab 15: Providers, Services & Modules in NestJS — Student Reference Guide

> **How to use this guide:** This document explains **Providers (Services)**, **Dependency Injection (DI)**, and **Modules** in NestJS—the core architectural pillars that separate HTTP routing from business logic. Study the generic `Course` module pattern below to build your **Lab 15** application independently.

---

## 🎯 Learning Objectives

By the end of this lab, you should be able to:

* Explain why business logic belongs in a **Service** (`@Injectable()`) rather than inside a Controller.
* Generate and implement a NestJS Service with `findAll`, `findOne`, `insert`, `update`, and `delete` methods.
* Connect a Controller and Service using **Constructor Dependency Injection**.
* Organize related Controllers and Providers inside a dedicated **Feature Module** (`@Module`) and import it into `AppModule`.

---

## 💡 Real-Life Analogy: Waiter (Controller) vs. Chef (Service)

Think of a **Restaurant**:

* **The Controller (`@Controller`) is the Waiter:** It greets guests at the door, takes their order (`@Get`, `@Post`, `@Param`), and delivers the plate back. The waiter **never cooks the food**.
* **The Service / Provider (`@Injectable`) is the Chef in the Kitchen:** It contains all the cooking logic (fetching data, calculations, database calls).
* **Dependency Injection (DI) is the Kitchen Pass:** NestJS automatically hands the Controller a ready-to-use Service instance via its `constructor(...)`—you never have to write `new CourseService()` manually!
* **The Module (`@Module`) is the Restaurant Branch:** It groups the Waiters (`controllers`) and Chefs (`providers`) belonging to one department together.

---

## 🗺️ Visual Diagram: Dependency Injection & Module Wiring

```text
  [ AppModule ] (Root)
        │  imports: [ CourseModule ]
        ▼
  [ CourseModule ] (@Module)
   ├── controllers: [ CourseController ] ◄── Handles HTTP requests (/course)
   │                        │
   │                        │ constructor(private readonly courseService: CourseService)
   │                        ▼
   └── providers:   [ CourseService ]    ◄── @Injectable() holds business logic
```

---

## 📚 Concept Breakdown & Syntax Patterns

### 1. Creating a Provider / Service (`@Injectable`)

Generate a module, controller, and service cleanly using Nest CLI:

```bash
nest g module course
nest g controller course --no-spec
nest g service course --no-spec
```

The `@Injectable()` decorator tells NestJS's IoC (Inversion of Control) container that this class can be managed and injected into other classes:

```typescript
// src/course/course.service.ts
import { Injectable } from '@nestjs/common';

@Injectable()
export class CourseService {
  findAll(): string {
    return 'All courses from CourseService';
  }

  findOne(id: string): string {
    return `Course #${id} from CourseService`;
  }

  insert(): string {
    return 'Course inserted via CourseService';
  }

  update(id: string): string {
    return `Course #${id} updated via CourseService`;
  }

  delete(id: string): string {
    return `Course #${id} deleted via CourseService`;
  }
}
```

---

### 2. Injecting a Service into a Controller

Declare `private readonly courseService: CourseService` inside the controller's `constructor`. Each route handler simply delegates work to `this.courseService`:

```typescript
// src/course/course.controller.ts
import { Controller, Get, Post, Put, Delete, Param } from '@nestjs/common';
import { CourseService } from './course.service';

@Controller('course')
export class CourseController {
  // Dependency Injection via constructor
  constructor(private readonly courseService: CourseService) {}

  @Get()
  findAll(): string {
    return this.courseService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string): string {
    return this.courseService.findOne(id);
  }

  @Post()
  insert(): string {
    return this.courseService.insert();
  }

  @Put(':id')
  update(@Param('id') id: string): string {
    return this.courseService.update(id);
  }

  @Delete(':id')
  delete(@Param('id') id: string): string {
    return this.courseService.delete(id);
  }
}
```

---

### 3. Organizing with `@Module()`

A feature module bundles its own `controllers` and `providers` instead of dumping everything into `app.module.ts`.

| `@Module` Property | Purpose |
| :--- | :--- |
| **`controllers`** | Controllers instantiated inside this module |
| **`providers`** | Services (`@Injectable`) available for injection in this module |
| **`imports`** | Other modules whose exported providers this module needs |
| **`exports`** | Subset of `providers` shared with other modules that import this one |

```typescript
// src/course/course.module.ts
import { Module } from '@nestjs/common';
import { CourseController } from './course.controller';
import { CourseService } from './course.service';

@Module({
  controllers: [CourseController],
  providers: [CourseService],
})
export class CourseModule {}
```

Then register `CourseModule` once inside `src/app.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { CourseModule } from './course/course.module';

@Module({
  imports: [CourseModule],
})
export class AppModule {}
```

> **Common Error Watch:** If NestJS throws *"Nest can't resolve dependencies of the CourseController (?)"*, check that `CourseService` is listed inside `providers: [...]` of the same module (and decorated with `@Injectable()`)!

---

## 📝 Lab 15 Tasks Checklist & Hints

| # | Type | Practical Task | Key Concept / Hint to Apply |
| :--- | :--- | :--- | :--- |
| **1** | **A** | Create a `student` service with `findAll`, `findOne`, `insert`, `update`, and `delete` methods returning `"Hello world"` (or method messages). | Run `nest g service student`, keep `@Injectable()`, and define the five methods (`Section 1`). |
| **2** | **A** | Combine `student` controller and `student` service in a NestJS app. | Inject `StudentService` in `StudentController`'s `constructor` and delegate each route (`@Get`, `@Post`, `@Put`/`@Patch`, `@Delete`) to `this.studentService` (`Section 2`). |
| **3** | **A** | Demonstrate a **Module** in NestJS. | Create `StudentModule` (`@Module({ controllers: [StudentController], providers: [StudentService] })`) and import it in `AppModule` (`Section 3`). |

---

## 🧠 Self-Check Questions (Before Viva)

1. Why do we inject `StudentService` through the `constructor` instead of creating `const s = new StudentService()` inside every controller method?
2. What is the role of the `@Injectable()` decorator on a service class?
3. If `ModuleA` wants to inject a service created in `ModuleB`, what two arrays must be updated in `ModuleB` and `ModuleA`?
4. What error does NestJS throw if a controller injects a service that was forgotten in the module's `providers` array?
