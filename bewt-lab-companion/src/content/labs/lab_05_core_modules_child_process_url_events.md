# Lab 05: Node.js Core Modules — `child_process`, `url`, and `events`

## 1. Objective & Real-World Applications
Node.js is built on an event-driven architecture and provides core modules to interact with the operating system, parse web addresses, and manage asynchronous workflows without external dependencies.

* **`child_process` Module:** Enables a Node.js application to execute system-level shell commands or run external scripts in separate processes.
  * *Real-Life Example:* A video-streaming platform (e.g., YouTube) uses `child_process` to invoke `ffmpeg` for video compression, or a CI/CD pipeline runs Git and Docker commands automatically during deployment.
* **`url` Module (WHATWG URL API):** Provides utilities for parsing, validating, and constructing URLs and their query parameters reliably.
  * *Real-Life Example:* An e-commerce backend parses incoming filter URLs (such as `https://store.com/products?category=laptops&sort=price`) to query the database accurately, or constructs dynamic payment-gateway callback URLs.
* **`events` Module (`EventEmitter`):** Implements the Observer (Publish-Subscribe) design pattern, which forms the foundation of Node.js's asynchronous architecture.
  * *Real-Life Example:* In an e-commerce checkout system, emitting an `orderPlaced` event can independently trigger multiple listeners—one to send a confirmation email, another to update inventory, and a third to generate an invoice.

---

## 2. Syntax Reference

### A. Executing System Commands (`child_process`)
```javascript
const { exec, spawn } = require('child_process');

// 1. exec() — Buffers the entire output in memory; ideal for short commands
exec('<shell-command>', (error, stdout, stderr) => {
  if (error) {
    console.error(`Execution Error: ${error.message}`);
    return;
  }
  if (stderr) {
    console.error(`Standard Error: ${stderr}`);
    return;
  }
  console.log(`Output:\n${stdout}`);
});

// 2. spawn() — Streams output in chunks; ideal for large outputs or long-running processes
const child = spawn('<command>', ['<arg1>', '<arg2>'], { shell: true });

child.stdout.on('data', (data) => {
  console.log(`Output:\n${data.toString()}`);
});

child.stderr.on('data', (data) => {
  console.error(`Error:\n${data.toString()}`);
});

child.on('close', (code) => {
  console.log(`Process exited with code ${code}`);
});
```

### B. Current Working Directory (`process`)
```javascript
// Returns the directory from which the Node.js process was launched
console.log(process.cwd());
```

### C. Parsing and Constructing URLs (`url`)
```javascript
// Parsing an existing URL (WHATWG URL API is globally available in modern Node.js)
const myUrl = new URL('https://example.com:8080/api/users?role=admin&active=true');

myUrl.protocol;      // 'https:'
myUrl.hostname;      // 'example.com'
myUrl.pathname;      // '/api/users'
myUrl.searchParams;  // URLSearchParams object (use .get('key') or iterate with forEach)

// Constructing a URL dynamically with a base
const constructedUrl = new URL('/relative/path', 'https://example.com');
constructedUrl.searchParams.append('key', 'value');
constructedUrl.toString(); // Final formatted URL string
```

### D. Custom Events (`events`)
```javascript
const EventEmitter = require('events');

const emitter = new EventEmitter();

// Register an event listener
emitter.on('eventName', (arg) => {
  console.log('Event triggered with:', arg);
});

// Trigger (emit) the event
emitter.emit('eventName', 'Sample Payload');
```

---

## 3. Common Pitfalls & Technical Notes
* **Cross-Platform Shell Commands (`spawn`):** Listing directory contents uses `dir` on Windows and `ls` on macOS/Linux. Passing `{ shell: true }` as an option to `spawn()` prevents `ENOENT` errors on Windows when running built-in shell commands like `dir`.
* **`exec()` vs. `spawn()`:** Use `exec()` when you expect a small output (like a version number). Use `spawn()` when handling large data streams (like listing thousands of files or reading logs) to avoid exceeding the buffer limit.
* **Event Listener Registration Order:** Always register your listener with `.on()` **before** calling `.emit()`. Emitting an event before a listener is attached will result in no action being taken.
* **`process.cwd()` vs. `__dirname`:** `process.cwd()` returns the folder where you ran the `node` command, whereas `__dirname` always returns the folder where the script file itself is located.

---

## 4. Laboratory Exercises

### Tier A: Foundational Tasks
1. **Check Node Version (`child_process.exec`):** Write a Node.js program using `child_process.exec()` to execute a shell command that retrieves and displays the currently installed version of Node.js.
2. **URL Parsing (`url`):** Write a Node.js program that parses a sample URL containing a protocol, hostname, pathname, and multiple query parameters. Print each component separately to the console.

### Tier B: Applied Practice
3. **List Directory Contents (`child_process.spawn`):** Write a Node.js program using `child_process.spawn()` to execute the appropriate OS command to list all files and folders in the current directory and stream the output to the console.
4. **Current Working Directory (`process`):** Write a Node.js program to print the current working directory using the `process` global object.
5. **Dynamic URL Construction (`url`):** Create a new `URL` object using a base URL, programmatically append a pathname and at least two query parameters, and print the final constructed URL.
6. **Custom Event Handling (`events`):** Create an `EventEmitter` instance, register a listener for an event named `"greet"`, and print a formatted message when the event is triggered. Manually invoke the event using `.emit()`.

---

## 5. End-of-Lab Assessment (Viva / Tweak Check)
Be prepared to demonstrate and explain the following during sign-off:
1. Modify your `"greet"` event listener to accept a `studentName` parameter passed via `.emit('greet', 'Name')` and include it in the output.
2. Explain a real-world scenario where you would choose `spawn()` over `exec()`.
3. Demonstrate what happens to `process.cwd()` if you run your script from the parent directory (e.g., `node folder/script.js`).