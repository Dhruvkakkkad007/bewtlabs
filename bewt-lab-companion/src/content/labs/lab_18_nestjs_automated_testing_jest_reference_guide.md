# Lab 18: Automated Testing in NestJS Using Jest — Student Reference Guide

> **How to use this guide:** This document introduces **automated testing** in NestJS using **Jest**, explains unit tests vs. mocking, and shows how `Test.createTestingModule()` isolates your services and controllers. Study the generic `ProductService` & `ProductController` test examples below to write your **Lab 18** test suites independently.

---

## 🎯 Learning Objectives

By the end of this lab, you should be able to:

* Explain the difference between **manual testing** (Postman) and **automated unit testing** (Jest).
* Run NestJS test suites using `npm test`, `npm run test:watch`, and `npm run test:cov`.
* Write structured test cases using `describe()`, `it()`, `beforeEach()`, and `expect()` matchers.
* Use `Test.createTestingModule()` to create an isolated NestJS testing container.
* Mock database repositories or services using `jest.fn()` so tests run fast without a live database.

---

## 💡 Real-Life Analogy: Automated Car Crash & Sensor Diagnostics

* **Manual Testing (Postman)** is like driving a car around the block every time you tighten a bolt—slow, repetitive, and easy to miss edge cases.
* **Automated Unit Testing (Jest)** is a **diagnostic test bench**: you press one button (`npm test`), and a machine automatically checks every sensor and brake in milliseconds—telling you immediately if a recent code edit accidentally broke an old feature!
* **Mocking (`jest.fn()`)** is a **flight simulator**: instead of needing an actual MySQL server running just to test your `Service` logic, you supply a fake "pretend repository" returning predictable sample data.

---

## 🗺️ Visual Diagram: How NestJS Unit Testing Isolates Components

```text
  Real App:      Controller ──► Service ──► TypeORM Repository ──► Live MySQL
                                                  ▲
                                           Replaced in Unit Tests!
                                                  │
  Jest Unit Test: Test.createTestingModule ──► Service ──► Mock Repo (jest.fn())
```

---

## 📚 Concept Breakdown & Syntax Patterns

### 1. Jest Files & CLI Test Commands

Whenever Nest CLI generates a controller or service (without `--no-spec`), it automatically creates a companion **`*.spec.ts`** file right next to it. Jest scans `src/` for any file ending in `.spec.ts`.

```bash
# Run all unit tests once
npm test

# Re-run tests automatically whenever you save a file
npm run test:watch

# Run tests and generate a code coverage report
npm run test:cov
```

---

### 2. Core Jest Building Blocks & Common Matchers

| Function / Matcher | Purpose | Example |
| :--- | :--- | :--- |
| **`describe('name', fn)`** | Groups related test cases into a suite | `describe('ProductService', () => { ... })` |
| **`beforeEach(fn)`** | Runs fresh setup before **every** `it()` test | Rebuilds the testing module cleanly |
| **`it('should ...', fn)`** | Defines one single test assertion case | `it('should return all products', ...)` |
| **`.toBe(val)`** | Checks strict equality (`===`) for primitives | `expect(sum).toBe(10)` |
| **`.toEqual(obj)`** | Checks deep value equality for objects/arrays | `expect(list).toEqual([{ id: 1 }])` |
| **`.rejects.toThrow(...)`** | Verifies an `async` function throws an error | `await expect(fn()).rejects.toThrow(NotFoundException)` |

---

### 3. Unit Testing a NestJS Service (with a Mocked Repository)

Using `Test.createTestingModule()`, you provide the real Service alongside a **mocked** dependency using `getRepositoryToken(Entity)` (or a mock service class):

```typescript
// src/product/product.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ProductService } from './product.service';
import { Product } from './entities/product.entity';

describe('ProductService', () => {
  let service: ProductService;

  // Fake repository simulating MySQL responses
  const mockProductRepo = {
    find: jest.fn().mockResolvedValue([{ ProductID: 1, ProductName: 'Mouse', Price: 500 }]),
    findOneBy: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductService,
        {
          provide: getRepositoryToken(Product),
          useValue: mockProductRepo,
        },
      ],
    }).compile();

    service = module.get<ProductService>(ProductService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return an array of products', async () => {
    const result = await service.findAll();
    expect(result).toHaveLength(1);
    expect(result[0].ProductName).toBe('Mouse');
  });

  it('should throw NotFoundException when product does not exist', async () => {
    mockProductRepo.findOneBy.mockResolvedValue(null);
    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });
});
```

---

### 4. Unit Testing a NestJS Controller (with a Mocked Service)

To test a Controller independently, mock its Service methods with `useValue`:

```typescript
// src/product/product.controller.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';

describe('ProductController', () => {
  let controller: ProductController;

  const mockProductService = {
    findAll: jest.fn(() => [{ id: 1, name: 'Keyboard' }]),
    findOne: jest.fn((id: number) => ({ id, name: 'Keyboard' })),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductController],
      providers: [
        { provide: ProductService, useValue: mockProductService },
      ],
    }).compile();

    controller = module.get<ProductController>(ProductController);
  });

  it('should call service.findAll() and return items', () => {
    expect(controller.findAll()).toEqual([{ id: 1, name: 'Keyboard' }]);
    expect(mockProductService.findAll).toHaveBeenCalled();
  });
});
```

---

## 📝 Lab 18 Tasks Checklist & Hints

| # | Task | Key Concept / Hint to Apply |
| :--- | :--- | :--- |
| **1** | Explore existing `app.controller.spec.ts` and run `npm test`. | Run `npm test` in your NestJS project and observe the **PASS** summary in the terminal (`Section 1`). |
| **2** | Write Jest unit tests for your **Service** (`create`, `findAll`, `findOne`, `update`, `delete`, and error cases). | Use `Test.createTestingModule()` and mock any repository/dependency with `jest.fn()`. Test both valid results and `NotFoundException` (`Sections 2 & 3`). |
| **3** | Write Jest unit tests for your **Controller** verifying routes delegate properly to the Service. | Mock the Service via `{ provide: MyService, useValue: mockService }` and assert `expect(...).toHaveBeenCalled()` (`Section 4`). |
| **4** | Inspect test coverage with `npm run test:cov`. | Check the coverage table (% Statements, Branches, Functions, Lines) to spot untested edge cases (`Section 1`). |

---

## 🧠 Self-Check Questions (Before Viva)

1. Why do we mock the database repository in unit tests instead of connecting directly to MySQL?
2. What is the difference between `.toBe()` and `.toEqual()` in Jest?
3. Why does `beforeEach()` recreate the testing module before every `it()` block?
4. How does `expect(mockFn).toHaveBeenCalledWith(1)` help verify a controller method?
