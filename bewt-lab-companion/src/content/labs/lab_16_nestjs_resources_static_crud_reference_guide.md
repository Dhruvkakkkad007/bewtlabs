# Lab 16: Resources & Static Array CRUD API in NestJS — Student Reference Guide

> **How to use this guide:** This document introduces the NestJS **Resource Generator** (`nest g resource`), explains **Entities** and **DTOs (Data Transfer Objects)**, and shows how to implement full in-memory **static array CRUD** inside a NestJS service. Study the generic `Employee` resource pattern below to build your **Lab 16** APIs independently.

---

## 🎯 Learning Objectives

By the end of this lab, you should be able to:

* Scaffold a complete REST resource (Module + Controller + Service + DTOs + Entity) in one command using `nest g resource`.
* Explain the purpose of **Entities** (data shapes) and **DTOs** (`Create...Dto`, `Update...Dto`).
* Implement full CRUD operations (`GET`, `POST`, `PATCH`/`PUT`, `DELETE`) backed by a `private` TypeScript array in a Service.
* Handle missing IDs properly using NestJS's `NotFoundException`.
* Manage multiple independent resources inside one NestJS application.

---

## 💡 Real-Life Analogy: Instant Prefab Apartment Unit

* In **Lab 15**, you built the walls (`module`), wiring (`service`), and door (`controller`) one command at a time.
* In **Lab 16**, **`nest g resource <name>`** acts like a **prefab building generator**—with a single command, it scaffolds the entire unit together (Module, Controller, Service, Entity blueprint, and DTO input forms), already wired up and registered in `AppModule`!

---

## 🗺️ Visual Diagram: Files Created by `nest g resource`

```text
  Command: nest g resource employee   (Choose: "REST API" → "Yes" for CRUD entry points)
  │
  └── src/employee/
      ├── dto/
      │   ├── create-employee.dto.ts   ◄── Shape of POST request body
      │   └── update-employee.dto.ts   ◄── PartialType(CreateEmployeeDto) for PATCH/PUT
      ├── entities/
      │   └── employee.entity.ts       ◄── Data structure/class for an Employee item
      ├── employee.controller.ts       ◄── Pre-built @Get, @Post, @Patch, @Delete routes
      ├── employee.service.ts          ◄── Put your array & CRUD logic here!
      └── employee.module.ts           ◄── Auto-imported into AppModule
```

---

## 📚 Concept Breakdown & Syntax Patterns

### 1. Generating a Resource & Understanding DTOs / Entities

Run the interactive generator:

```bash
nest g resource employee
```
Select **REST API** when prompted for transport layer, and **Y** to generate CRUD entry points.

* **Entity (`employee.entity.ts`):** Defines the fields of one record.
* **DTO (`create-employee.dto.ts`):** Defines what data the client sends in `@Body()` when creating or updating a record.

```typescript
// src/employee/entities/employee.entity.ts
export class Employee {
  id: number;
  name: string;
  role: string;
  salary: number;
}

// src/employee/dto/create-employee.dto.ts
export class CreateEmployeeDto {
  name: string;
  role: string;
  salary: number;
}
```

---

### 2. Implementing Static Array CRUD in the Service

Because route parameters arrive as strings (`id: string`), notice how the generated controller converts `id` to a number using `+id` (unary plus, e.g., `this.employeeService.findOne(+id)`).

| CRUD Action | Array Technique | Error Handling |
| :--- | :--- | :--- |
| **Find All** | Return `this.items` | — |
| **Find One** | `this.items.find((item) => item.id === id)` | Throw `NotFoundException` if `!item` |
| **Create** | Generate next `id` + `this.items.push(newItem)` | — |
| **Update** | `findIndex()` + merge `{ ...this.items[index], ...dto }` | Throw `NotFoundException` if `index === -1` |
| **Delete** | `findIndex()` + `this.items.splice(index, 1)` | Throw `NotFoundException` if `index === -1` |

```typescript
// src/employee/employee.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { Employee } from './entities/employee.entity';

@Injectable()
export class EmployeeService {
  private employees: Employee[] = [
    { id: 1, name: 'Aarav', role: 'Developer', salary: 50000 },
    { id: 2, name: 'Meera', role: 'Designer', salary: 45000 },
  ];

  findAll(): Employee[] {
    return this.employees;
  }

  findOne(id: number): Employee {
    const emp = this.employees.find((e) => e.id === id);
    if (!emp) throw new NotFoundException(`Employee #${id} not found`);
    return emp;
  }

  create(createDto: CreateEmployeeDto): Employee {
    const nextId =
      this.employees.length > 0
        ? Math.max(...this.employees.map((e) => e.id)) + 1
        : 1;
    const newEmp: Employee = { id: nextId, ...createDto };
    this.employees.push(newEmp);
    return newEmp;
  }

  update(id: number, updateDto: UpdateEmployeeDto): Employee {
    const index = this.employees.findIndex((e) => e.id === id);
    if (index === -1) throw new NotFoundException(`Employee #${id} not found`);

    this.employees[index] = { ...this.employees[index], ...updateDto };
    return this.employees[index];
  }

  remove(id: number): { deleted: Employee } {
    const index = this.employees.findIndex((e) => e.id === id);
    if (index === -1) throw new NotFoundException(`Employee #${id} not found`);

    const [deleted] = this.employees.splice(index, 1);
    return { deleted };
  }
}
```

> **Teaching Tip:** Notice why `Math.max(...) + 1` (or an incrementing counter) is safer for IDs than `array.length + 1`: if you delete item #1 from `[1, 2]`, `length + 1` would produce duplicate ID `2`! Also remind students that static arrays reset to their initial values whenever the Nest server restarts.

---

## 📝 Lab 16 Tasks Checklist & Hints

| # | Type | Practical Task | Key Concept / Hint to Apply |
| :--- | :--- | :--- | :--- |
| **1** | **A** | Create a `student` resource. | Run `nest g resource student` (REST API + CRUD endpoints) and inspect the generated `dto/`, `entities/`, controller, service, and module (`Section 1`). |
| **2** | **A** | Implement static array CRUD API for `students` (`id`, `name`, `branch`, `semester`). | Define fields in `Student` entity & `CreateStudentDto`, store the initial 3-student array in `StudentService`, and wire `findAll`, `findOne`, `create`, `update`, `remove` (`Section 2`). |
| **3** | **C** | Implement static array CRUD API for **3 different arrays** (e.g., `student`, `course`, `book`). | Generate two more resources (`nest g resource course` and `nest g resource book`), update their entities/DTOs (`{ id, title, credits, instructor }` and `{ id, title, author, available }`), and test all endpoints in Postman (`Section 2`). |

---

## 🧠 Self-Check Questions (Before Viva)

1. What files does `nest g resource student` generate, and what does `PartialType(CreateStudentDto)` inside `UpdateStudentDto` do?
2. Why does the generated controller call `this.studentService.findOne(+id)` with a `+` sign before `id`?
3. What HTTP status code does `throw new NotFoundException(...)` automatically send back to Postman?
4. Why do changes made via `POST`, `PATCH`, or `DELETE` disappear when you restart `npm run start:dev`? *(Connecting to Lab 17: storing data permanently in MySQL!)*
