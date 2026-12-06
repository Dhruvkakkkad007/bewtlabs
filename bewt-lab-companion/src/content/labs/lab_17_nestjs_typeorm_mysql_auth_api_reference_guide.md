# Lab 17: Creating NestJS API with TypeORM, MySQL & JWT Auth — Student Reference Guide

> **How to use this guide:** This document explains how to replace in-memory arrays with persistent **MySQL** tables using **TypeORM**, and how to add **Register, Login (JWT + bcrypt)**, and **Forgot Password** endpoints in NestJS. Study the generic `Product` & `Account` patterns below to build **Lab 17** independently.

---

## 🎯 Learning Objectives

By the end of this lab, you should be able to:

* Configure **TypeORM** and the **MySQL** driver (`mysql2`) inside `AppModule`.
* Map a TypeScript class to a MySQL table using `@Entity()`, `@PrimaryGeneratedColumn()`, and `@Column()`.
* Inject a TypeORM **Repository** (`@InjectRepository`) into a NestJS service for async MySQL CRUD operations.
* Build **Register** and **Login** APIs using `bcrypt` password hashing and `@nestjs/jwt` tokens.
* Implement a secure **Forgot Password / Reset Password** API workflow.

---

## 💡 Real-Life Analogy: Whiteboard vs. Ledger Book + Vault

* **Static Arrays (Lab 16)** are a **whiteboard**: fast to write on, but wiped clean every time the server restarts.
* **TypeORM + MySQL** is a **permanent ledger book with a translator**: you write clean TypeScript objects (`repo.save(...)`), and TypeORM translates them into SQL queries (`INSERT INTO ...`, `SELECT * FROM ...`) stored safely in MySQL!
* **`bcrypt` + JWT** is a **locked safe**: passwords are scrambled into irreversible hashes before entering the ledger, and logins issue a signed JWT pass.

---

## 🗺️ Visual Diagram: NestJS + TypeORM + MySQL Architecture

```text
  [ Controller ] ──► [ Service (@InjectRepository) ] ──► [ TypeORM ] ──► [ MySQL Table ]
   HTTP Routes         Async Business Logic              SQL Translator    Persistent Rows
```

---

## 📚 Concept Breakdown & Syntax Patterns

### 1. Required Packages & MySQL Connection (`TypeOrmModule`)

Install the required packages inside your NestJS project:

```bash
npm install @nestjs/typeorm typeorm mysql2 @nestjs/jwt bcrypt
npm install -D @types/bcrypt
```

Create an empty database in MySQL Workbench / phpMyAdmin (e.g., `shop_db`), then configure `TypeOrmModule.forRoot()` in `src/app.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: 'localhost',
      port: 3306,
      username: 'root',
      password: 'your_mysql_password',
      database: 'shop_db',
      autoLoadEntities: true, // Automatically loads entities registered with forFeature()
      synchronize: true,      // Auto-creates/updates tables (use ONLY in development!)
    }),
  ],
})
export class AppModule {}
```

---

### 2. Defining a TypeORM Entity & Repository CRUD

Decorate your entity class so TypeORM creates the corresponding MySQL table columns:

```typescript
// src/product/entities/product.entity.ts
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('products') // Table name in MySQL
export class Product {
  @PrimaryGeneratedColumn()
  ProductID: number;

  @Column({ length: 100 })
  ProductName: string;

  @Column('decimal', { precision: 10, scale: 2 })
  Price: number;

  @Column({ default: true })
  InStock: boolean;
}
```

Register `[Product]` in `ProductModule` (`imports: [TypeOrmModule.forFeature([Product])]`), then inject `Repository<Product>` in `ProductService`:

| CRUD Action | TypeORM Repository Method |
| :--- | :--- |
| **Get All** | `this.repo.find()` |
| **Get By ID** | `this.repo.findOneBy({ ProductID: id })` |
| **Create** | `const row = this.repo.create(dto); return this.repo.save(row);` |
| **Update** | `await this.repo.update(id, dto); return this.findOne(id);` |
| **Delete** | `await this.repo.delete(id);` |

```typescript
// src/product/product.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
  ) {}

  findAll() {
    return this.productRepo.find();
  }

  async findOne(id: number) {
    const item = await this.productRepo.findOneBy({ ProductID: id });
    if (!item) throw new NotFoundException(`Product #${id} not found`);
    return item;
  }

  create(dto: Partial<Product>) {
    const newRow = this.productRepo.create(dto);
    return this.productRepo.save(newRow);
  }
}
```

---

### 3. Authentication API (`register` & `login` with JWT + `bcrypt`)

Register `JwtModule.register({ secret: 'YOUR_SECRET_KEY', signOptions: { expiresIn: '1h' } })` in `AuthModule`.

```typescript
// Inside AuthService
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';

// 1. Register: Hash password before saving
async register(email: string, plainPassword: string, name: string) {
  const hashedPassword = await bcrypt.hash(plainPassword, 10);
  const user = this.userRepo.create({ email, password: hashedPassword, name });
  await this.userRepo.save(user);
  return { message: 'User registered successfully' };
}

// 2. Login: Verify hash and sign JWT
async login(email: string, plainPassword: string) {
  const user = await this.userRepo.findOneBy({ email });
  if (!user || !(await bcrypt.compare(plainPassword, user.password))) {
    throw new UnauthorizedException('Invalid email or password');
  }
  const payload = { sub: user.id, email: user.email };
  return { access_token: await this.jwtService.signAsync(payload) };
}
```

---

### 4. Forgot Password API Flow

A clean forgot-password feature uses a **2-step token/OTP flow** (or a direct verified reset in basic lab setups):

```text
  Step 1: POST /auth/forgot-password { email }
          ├── Look up user by email (throw 404 if not found)
          ├── Generate short-lived reset token (or 6-digit OTP) & expiry timestamp
          └── Save resetToken + resetTokenExpiry in DB (return/email token for testing)

  Step 2: POST /auth/reset-password { email, token, newPassword }
          ├── Verify token matches & Date.now() < resetTokenExpiry
          ├── Hash newPassword with bcrypt.hash(newPassword, 10)
          └── Save updated password & clear resetToken fields
```

---

## 📝 Lab 17 Tasks Checklist & Hints

| # | Type | Practical Task | Key Concept / Hint to Apply |
| :--- | :--- | :--- | :--- |
| **1** | **A** | Create complete REST API for `students` table stored in MySQL (`StudentID`, `StudentName`, `StudentAge`, `StudentGender`, `StudentRollNo`, `StudentSemester`, etc.). | Set up `TypeOrmModule.forRoot` with `mysql`, define `Student` `@Entity()`, import `TypeOrmModule.forFeature([Student])`, and inject `Repository<Student>` (`Sections 1 & 2`). |
| **2** | **B** | Create a complete Authentication API with `register` and `login` features. | Hash passwords with `bcrypt.hash()`, verify with `bcrypt.compare()`, and return a JWT using `JwtService.signAsync()` (`Section 3`). |
| **3** | **C** | Implement a **Forgot Password** feature API. | Add `resetToken` & `resetExpiry` columns to your User entity, build `/forgot-password` to generate/save the reset code, and `/reset-password` to verify and save the newly hashed password (`Section 4`). |

---

## 🧠 Self-Check Questions (Before Viva)

1. Why should `synchronize: true` in `TypeOrmModule.forRoot()` **never** be enabled in a live production database?
2. What is the purpose of `TypeOrmModule.forFeature([Student])` inside `StudentModule`?
3. Why do we store `await bcrypt.hash(password, 10)` in MySQL instead of the raw password string?
4. In a Forgot Password API, why should a reset token or OTP always have an **expiration time**?
