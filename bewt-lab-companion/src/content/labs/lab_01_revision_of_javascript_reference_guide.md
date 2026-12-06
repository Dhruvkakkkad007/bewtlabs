# Lab 01: Revision of JavaScript — Student Reference Guide

> **How to use this guide:** This document explains the core concepts, syntax patterns, and real-world analogies needed to complete **Lab 01**. Study the generic examples below, then apply those patterns to solve the lab tasks on your own.

---

## 🎯 Learning Objectives

By the end of this lab, you should be able to:
* Display output across different browser targets (developer console, document body, and popup dialogs).
* Attach JavaScript to an HTML page both internally and externally.
* Store and organize data using variables, arrays, and objects.
* Control program flow using functions, `if-else` conditions, and `for` / `while` loops.
* Interact with users via browser dialog boxes (`alert`, `prompt`, `confirm`).
* Dynamically update HTML elements and respond to mouse/keyboard events through the DOM.
* Validate user input using built-in string methods and Regular Expressions (Regex).
* Pass functions as arguments using callbacks.

---

## 💡 Real-Life Analogy: The Smart House

Think of building a webpage like constructing a **Smart House**:
* **HTML** is the **physical structure** (walls, doors, rooms, and windows).
* **CSS** is the **interior styling** (paint colors, curtains, furniture placement).
* **JavaScript** is the **electrical wiring and smart automation**—it turns on lights when a switch is pressed (events), verifies a passcode before unlocking a door (conditions & regex validation), and displays status alerts on a wall panel (DOM updates).

---

## 📚 Concept Breakdown & Syntax Patterns

### 1. Output Methods in JavaScript

Different output methods serve different audiences—developers debugging behind the scenes vs. users viewing the page.

* **Analogy:**
  * `console.log()` is a mechanic's diagnostic scanner plugged under the hood (only visible in Developer Tools).
  * `document.write()` prints ink directly onto the paper page while it is being created.
  * `alert()` is a loudspeaker announcement that pauses everything until the user clicks **OK**.

#### Syntax Pattern
```javascript
// Prints to the browser's Developer Console (F12 -> Console)
console.log("Debug message here");

// Writes HTML or text directly into the page stream
document.write("<p>Text written to page</p>");

// Opens a modal browser popup
alert("Notification message");
```

---

### 2. Internal vs. External JavaScript

* **Internal (Embedded) JS:** Written inside `<script> ... </script>` tags directly within your `.html` file. Useful for small, single-page scripts.
* **External JS:** Written in a standalone `.js` file (e.g., `app.js`) and connected to HTML using the `src` attribute. Keeps structure (HTML) separate from behavior (JS) and lets multiple pages share the same script.

#### Syntax Pattern
```html
<!-- Inside your HTML file -->
<p id="demoText">Sample paragraph</p>

<!-- Internal Script -->
<script>
  // JavaScript written directly inside HTML
</script>

<!-- External Script (links to a separate .js file) -->
<script src="app.js"></script>
```

> **Tip:** Place `<script>` tags right before the closing `</body>` tag so that HTML elements exist in the browser before your script tries to select or style them.

---

### 3. Variables, Arrays, and Objects

* **Variables (`let`, `const`):** Named storage boxes holding a single value (text, number, boolean). Use `const` when a value shouldn't be reassigned, and `let` when it may change.
* **Arrays:** Ordered lists indexed starting from `0` (like numbered lockers in a hallway).
* **Objects:** Named collections of `key: value` pairs (like an ID card holding multiple details about one entity).

#### Syntax Pattern
```javascript
// Variable
let courseTitle = "Web Technologies";

// Array (0-based indexing)
let fruits = ["Apple", "Banana", "Mango"];
console.log(fruits[0]);      // Accesses "Apple"
console.log(fruits.length);  // Total items: 3

// Object (Key-Value pairs)
let book = {
  title: "Clean Code",
  pages: 464,
  isAvailable: true
};
console.log(book.title);     // Dot notation to read a property
```

---

### 4. Functions, Conditionals, and Loops

* **Functions:** Reusable mini-machines—accept inputs (**parameters**), process them, and optionally send back a result using `return`.
* **Conditionals (`if-else`):** Decision branches based on whether a condition evaluates to `true` or `false`. The modulus operator (`%`) gives the remainder of a division (helpful for divisibility checks).
* **Loops (`for`, `while`):** Repeat a block of code while a condition stays `true`.
  * Use a **`for` loop** when you know the exact start, end, and step count.
  * Use a **`while` loop** when repetition depends on a condition checked before each cycle.

#### Syntax Pattern
```javascript
// Function with parameters and return value
function multiply(x, y) {
  return x * y;
}

// Conditional check
let temperature = 32;
if (temperature > 30) {
  console.log("It is warm.");
} else {
  console.log("It is pleasant.");
}

// 'for' loop structure
for (let i = 0; i < 5; i++) {
  console.log("Iteration:", i);
}

// 'while' loop structure
let counter = 0;
while (counter < 5) {
  console.log("Count:", counter);
  counter++; // Don't forget to update the counter to avoid an infinite loop!
}
```

---

### 5. Interactive Popup Dialogs

JavaScript provides three built-in modal dialogs for quick user interaction:
* `prompt("Question?")`: Displays an input field; returns the entered string (or `null` if cancelled).
* `confirm("Are you sure?")`: Displays **OK** and **Cancel** buttons; returns `true` or `false`.
* `alert("Message")`: Displays a message with an **OK** button.

#### Syntax Pattern
```javascript
let city = prompt("Which city do you live in?");
let proceed = confirm("Save " + city + " as your location?");

if (proceed) {
  alert("Location saved: " + city);
}
```

---

### 6. DOM Manipulation & Event Listeners

* **Analogy:** The **DOM (Document Object Model)** acts like a live remote control for every tag on your webpage. **Events** (`click`, `keydown`, `submit`) are the signals triggered when a user interacts with the page.

#### Common DOM & Event Methods
1. **Selecting an element:** `document.getElementById("elementId")`
2. **Changing text:** `element.textContent = "New text"`
3. **Changing inline CSS styles:** `element.style.color = "red"` or `element.style.backgroundColor = "lightyellow"` *(note camelCase in JS for hyphenated CSS properties)*
4. **Listening for events:** `element.addEventListener("eventName", function(event) { ... })`
   * Mouse click event name: `"click"`
   * Keyboard press event name: `"keydown"` (use `event.key` to inspect which key was pressed)

#### Syntax Pattern
```javascript
const box = document.getElementById("infoBox");
const triggerBtn = document.getElementById("actionBtn");

triggerBtn.addEventListener("click", function () {
  box.textContent = "Updated via DOM!";
  box.style.backgroundColor = "#e0f7fa";
});

document.addEventListener("keydown", function (event) {
  console.log("Pressed key:", event.key);
});
```

---

### 7. Built-in String Functions & Regular Expressions (Regex)

* **Built-in String Methods:**
  * `.trim()` removes accidental leading and trailing spaces from user input.
  * `.toUpperCase()` / `.toLowerCase()` standardizes letter casing.
  * `.length` checks character count.
* **Regular Expressions (Regex):** Search patterns enclosed between `/ ... /` used to verify whether text matches a specific format.
  * `^` = start of string, `$` = end of string
  * `[A-Za-z\s]+` = one or more uppercase/lowercase letters or spaces
  * `\d{10}` = exactly 10 digits (`0–9`)
  * `pattern.test(value)` returns `true` if `value` matches `pattern`, otherwise `false`.

#### Syntax Pattern
```javascript
// Prevent a form from refreshing the page on submit
formElement.addEventListener("submit", function (event) {
  event.preventDefault();

  let rawInput = inputElement.value.trim();
  let codePattern = /^[A-Z]{3}\d{3}$/; // Example: 3 uppercase letters + 3 digits (e.g., ABC123)

  if (codePattern.test(rawInput)) {
    console.log("Valid format!");
  } else {
    console.log("Invalid format!");
  }
});
```

---

### 8. Callback Functions

* **Real-Life Analogy:** Imagine ordering food at a busy counter and leaving your phone number (the **callback**). The kitchen prepares the order (`processTask`) without knowing *who* you are—once done, they dial the number you provided to hand over the result.

In JavaScript, functions are values—you can pass one function into another function as an argument and invoke it inside.

#### Syntax Pattern
```javascript
// Worker functions
function doubleValue(n) {
  return n * 2;
}

function squareValue(n) {
  return n * n;
}

// Higher-order function accepting a callback
function calculate(num, operationCallback) {
  return operationCallback(num); // Invokes whichever function was passed in
}

// Pass the function name WITHOUT parentheses ()
console.log(calculate(5, doubleValue)); // 10
console.log(calculate(5, squareValue)); // 25
```

---

## 📝 Lab 01 Tasks Checklist & Hints

Use the concepts above to implement each task in your lab file:

| # | Type | Practical Task | Key Concept / Hint to Apply |
| :--- | :--- | :--- | :--- |
| **1** | **A** | Display `"Hello World"` using `console.log()`, `document.write()`, and `alert()`. | Combine all three output methods in a single HTML file (`Section 1`). |
| **2** | **A** | Demonstrate internal (`document.write("Internal Script")`) and external JS (change font color). | Use `<script>` inside HTML for internal output, and link a separate `.js` file that selects an element by ID and sets `.style.color` (`Section 2`). |
| **3** | **A** | Create a variable and print its value. | Declare with `let` or `const` and log or display it (`Section 3`). |
| **4** | **A** | Create an array of five student names and display all elements. | Store 5 strings in `[...]` and iterate over them using a loop (`Sections 3 & 4`). |
| **5** | **A** | Create a function that accepts two numbers and returns their sum. | Define `function sum(a, b)` using the `return` keyword (`Section 4`). |
| **6** | **A** | Check whether a given number is odd or even using `if-else`. | Check if `number % 2 === 0` (`Section 4`). |
| **7** | **A** | Print numbers from `1` to `10` using a `for` loop and a `while` loop. | Write two separate loops starting at `1` and stopping at `<= 10` (`Section 4`). |
| **8** | **A** | Use `alert()`, `prompt()`, and `confirm()` to accept a user's name and display a welcome message. | Capture input with `prompt()`, verify with `confirm()`, and greet with `alert()` (`Section 5`). |
| **9** | **B** | Create a `student` object with `name`, `age`, and enrollment number, and display its properties. | Define `{ name: ..., age: ..., enrollmentNo: ... }` and access each key (`Section 3`). |
| **10** | **A** | Use DOM methods to change heading text (`"Heading Changed!"`) and background color on button click. | Attach a `"click"` listener to a `<button>` and update `h1.textContent` and `document.body.style.backgroundColor` (`Section 6`). |
| **11** | **B** | Demonstrate mouse click and keyboard events on an HTML element. | Listen for `"click"` on a button and `"keydown"` on the document/element, displaying `event.key` (`Section 6`). |
| **12** | **A** | Demonstrate built-in functions and form validation using conditions and Regex for name and mobile number. | Use `.trim()`, `event.preventDefault()`, and `.test()` with Regex patterns for letters-only names and 10-digit mobile numbers (`Section 7`). |
| **13** | **B** | Demonstrate callback functions with `numberOperation(a, b, callback)`, `sum`, `diff`, `sumPrint()`, and `diffPrint()`. | Have `numberOperation` return `callback(a, b)`, and have `sumPrint` / `diffPrint` pass `sum` / `diff` without `()` (`Section 8`). |

---

## 🧠 Self-Check Questions (Before Viva)

1. Why do we pass `sum` instead of `sum()` when passing a callback function into `numberOperation(a, b, sum)`?
2. What happens if you forget to call `event.preventDefault()` inside a form's `submit` event listener?
3. How is `document.getElementById("title").textContent` different from `document.write()`?
4. When checking a mobile number with Regex, why are the anchors `^` and `$` important? *(Think about what happens if someone enters a 12-digit number without anchors!)*