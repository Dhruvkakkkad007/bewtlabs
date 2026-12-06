# Lab 02: Revision of ES6 — Student Reference Guide

> **How to use this guide:** This document introduces modern **ES6 (ECMAScript 2015)** features with real-world analogies, generic syntax patterns, and hints so you can understand the concepts and implement all **Lab 02** tasks independently.

---

## 🎯 Learning Objectives

By the end of this lab, you should be able to:

* Choose between `var`, `let`, and `const` based on scoping and reassignment rules.
* Write concise functions using **arrow function** syntax (`=>`).
* Format multi-line strings and embed variables cleanly with **template literals** (`` ` ` ``).
* Extract values from arrays and properties from objects using **destructuring**.
* Clone, merge, and collect values flexibly using the **spread (`...`)** and **rest (`...`)** operators.
* Assign fallback arguments using **default parameters**.
* Iterate over object keys (`for...in`) and iterable values (`for...of`).
* Transform, iterate, and search arrays using `forEach()`, `map()`, `filter()`, and `find()`.

---

## 💡 Real-Life Analogy: Moving from a Manual Toolbox to a Smart Workshop

Think of classic JavaScript (ES5) vs. **ES6**:

* **ES5** is like working with basic hand tools—you *can* build anything, but you spend extra time measuring, unpacking boxes one item at a time, and writing repetitive boilerplate.
* **ES6** upgrades your workspace with **power tools**:
  * **Labeled storage containers** (`const` for sealed crates, `let` for open bins).
  * **Quick-unpacking trays** (destructuring) instead of pulling items out one by one.
  * **Automated conveyor belts** (`map`, `filter`, `find`) that process an entire batch of items in a single pass instead of manual loops.

---

## 📚 Concept Breakdown & Syntax Patterns

### 1. `var` vs. `let` vs. `const`

| Keyword | Scope | Can Reassign? | Can Re-declare in Same Scope? | Best Practice |
| :--- | :--- | :--- | :--- | :--- |
| **`var`** | Function-scoped | Yes | Yes (error-prone) | Avoid in modern JS |
| **`let`** | Block-scoped (`{ }`) | Yes | No | Use when a value will change/update |
| **`const`** | Block-scoped (`{ }`) | No | No | Default choice for fixed values |

* **Analogy:** `const` is a **sealed glass trophy case** (the reference inside cannot be swapped out), while `let` is a **whiteboard** (you can erase and write a new value anytime).

#### Syntax Pattern

```javascript
const MAX_SPEED = 120; // Fixed constant — attempting MAX_SPEED = 150 throws a TypeError
let currentSpeed = 60; // Mutable variable
currentSpeed = 80;     // Allowed!

if (true) {
  let blockOnly = "Inside block";
  var leakedVar = "Escapes if-block";
}
// console.log(blockOnly); // ReferenceError (block-scoped)
console.log(leakedVar);    // Accessible outside block
```

---

### 2. Arrow Functions (`=>`)

Arrow functions provide a shorter syntax for writing function expressions. When the function body is a single expression, `{}` and the `return` keyword can be omitted (**implicit return**).

#### Syntax Pattern

```javascript
// Traditional function
function multiplyTraditional(a, b) {
  return a * b;
}

// Arrow function with explicit block body
const multiplyBlock = (a, b) => {
  return a * b;
};

// Arrow function with concise implicit return
const multiplyConcise = (a, b) => a * b;

console.log(multiplyConcise(4, 5)); // 20
```

---

### 3. Template Literals

Instead of gluing strings together with `+` signs, **template literals** wrap text in **backticks** (`` ` ``) and inject variables or expressions directly using `${expression}`.

#### Syntax Pattern

```javascript
const city = "Ahmedabad";
const temperature = 34;

// Using template literal
const report = `The current temperature in ${city} is ${temperature}°C.`;
console.log(report);
```

---

### 4. Array & Object Destructuring

* **Analogy:** Instead of opening a parcel and taking out items one by one (`box.item1`, `box.item2`), **destructuring** lets you unpack multiple values into standalone variables in a single line.
* **Array destructuring** matches by **position** (`[first, second]`).
* **Object destructuring** matches by **property name** (`{ key1, key2 }`).

#### Syntax Pattern

```javascript
// Array Destructuring (by position)
const colors = ["Red", "Green", "Blue"];
const [primary, secondary] = colors;
console.log(primary, secondary); // "Red" "Green"

// Object Destructuring (by property name)
const laptop = { brand: "Lenovo", ram: "16GB", ssd: "512GB" };
const { brand, ram } = laptop;
console.log(brand, ram); // "Lenovo" "16GB"
```

---

### 5. Spread Operator (`...`) vs. Rest Parameter (`...`)

Both use three dots (`...`), but in **opposite directions**:

* **Spread (`...`) — Expands:** Unpacks elements of an array (or object) into individual items. Great for shallow copying or merging arrays without mutating the original.
* **Rest (`...`) — Collects:** Gathers multiple remaining function arguments into a single real array.

#### Syntax Pattern

```javascript
// SPREAD: Copying and combining arrays
const batchA = [10, 20];
const copyOfA = [...batchA];              // Independent copy: [10, 20]
const batchB = [30, 40];
const combined = [...batchA, ...batchB];    // Merged array: [10, 20, 30, 40]

// REST: Collecting indefinite arguments in a function
function logItems(...items) {
  console.log("Total items received:", items.length);
  console.log("Items list:", items);
}

logItems("Pen", "Notebook", "Eraser");
```

---

### 6. Default Parameters

Default parameters assign a fallback value to a function parameter if the caller passes `undefined` or omits the argument altogether.

#### Syntax Pattern

```javascript
function welcomeUser(username = "Guest") {
  console.log(`Welcome, ${username}!`);
}

welcomeUser("Neha"); // "Welcome, Neha!"
welcomeUser();       // "Welcome, Guest!"
```

---

### 7. `for...in` vs. `for...of` Loops

* **`for...in` (Keys / Properties):** Iterates over the **property names (keys)** of an **object**. Access the value using bracket notation `obj[key]`.
* **`for...of` (Values):** Iterates directly over the **values** of an **iterable** such as an **array** or string.

#### Syntax Pattern

```javascript
// for...in -> Iterate over OBJECT keys
const car = { make: "Tata", model: "Nexon", year: 2025 };
for (let key in car) {
  console.log(`${key}: ${car[key]}`);
}

// for...of -> Iterate over ARRAY values
const languages = ["JavaScript", "Python", "TypeScript"];
for (let lang of languages) {
  console.log(lang);
}
```

---

### 8. Higher-Order Array Methods (`forEach`, `map`, `filter`, `find`)

Instead of writing manual index counters (`let i = 0; i < arr.length; i++`), ES6 array methods accept a callback function and process items cleanly:

| Method | Purpose | What It Returns |
| :--- | :--- | :--- |
| **`forEach(cb)`** | Runs a side effect (e.g., printing) for each element | `undefined` (does not create a new array) |
| **`map(cb)`** | Transforms every element into a new value | A **new array** of the exact same length |
| **`filter(cb)`** | Keeps **all** elements that satisfy a boolean test | A **new array** containing matching elements |
| **`find(cb)`** | Searches for the **first** element that satisfies a boolean test | The **single matching element** (or `undefined`) |

#### Syntax Pattern

```javascript
const prices = [100, 250, 400, 150, 500];

// 1. forEach(): Perform an action on each element
prices.forEach((price, index) => {
  console.log(`Item ${index + 1}: ₹${price}`);
});

// 2. map(): Create a new array with 10% tax added to every price
const withTax = prices.map((price) => price * 1.1);
console.log("With Tax:", withTax);

// 3. filter(): Get ALL prices greater than 200
const expensiveItems = prices.filter((price) => price > 200);
console.log("All > 200:", expensiveItems); // [250, 400, 500]

// 4. find(): Get ONLY the FIRST price greater than 200
const firstExpensive = prices.find((price) => price > 200);
console.log("First > 200:", firstExpensive); // 250
```

---

## 📝 Lab 02 Tasks Checklist & Hints

Apply the ES6 patterns above to solve each practical in **Lab 02**:

| # | Type | Practical Task | Key Concept / Hint to Apply |
| :--- | :--- | :--- | :--- |
| **1** | **A** | Demonstrate `var`, `let`, and `const` using the **Student Marks Management** scenario. | Use `const` for maximum marks (never changes), `let` for marks (updated after revaluation), and show what happens if you try reassigning a `const` (`Section 1`). |
| **2** | **A** | Create an arrow function that accepts two numbers and returns their sum. | Use `(a, b) => a + b` (`Section 2`). |
| **3** | **A** | Use template literals to display a student's `name`, `age`, and `branch` in one sentence. | Wrap the sentence in backticks `` `...` `` with `${name}`, `${age}`, and `${branch}` (`Section 3`). |
| **4** | **B** | Demonstrate array and object destructuring. | Unpack items from an array with `[a, b]` and properties from an object with `{ prop1, prop2 }` (`Section 4`). |
| **5** | **A** | Use the spread operator (`...`) to copy one array into another and combine two arrays. | Use `[...arr1]` to copy and `[...arr1, ...arr2]` to merge (`Section 5`). |
| **6** | **B** | Use the rest parameter (`...`) in a function to accept multiple numbers and display all received arguments. | Define `function showNumbers(...nums)` and log `nums` (`Section 5`). |
| **7** | **A** | Use default parameters so a function displays a default name when no argument is passed. | Define `function greet(name = "Default Name")` and call it once with an argument and once without (`Section 6`). |
| **8** | **B** | Use a `for...in` loop to display all property names and values of a `student` object. | Loop `for (let key in student)` and print both `key` and `student[key]` (`Section 7`). |
| **9** | **A** | Use a `for...of` loop to display all elements of an array of student names. | Loop `for (let name of studentNames)` and log each `name` (`Section 7`). |
| **10** | **B** | Use `forEach()` to display marks `[45, 60, 72, 35, 80]` and `map()` to add `5` grace marks to every student. | Remember: `forEach` logs each mark, while `map((m) => m + 5)` returns a brand-new array (`Section 8`). |
| **11** | **C** | Use `filter()` to find all students scoring `> 85` and `find()` to get the first student scoring `> 85` from `[85, 92, 78, 90, 88]`. | Note that `85` itself is **not** strictly greater than `85` (`>` vs `>=`), and compare the array returned by `filter()` vs. the single number returned by `find()` (`Section 8`). |

---

## 🧠 Self-Check Questions (Before Viva)

1. Why does `const` prevent reassigning a variable (`MAX_MARKS = 200`), yet still allow modifying a property inside a `const` object (`student.marks = 90`)?
2. What is the key difference between the return values of `array.filter(...)` and `array.find(...)` when multiple items match the condition?
3. When should you use `for...in` vs. `for...of`? What happens if you accidentally use `for...of` on a plain object?
4. How can you tell whether `...` in a piece of code is acting as a **spread operator** or a **rest parameter**?