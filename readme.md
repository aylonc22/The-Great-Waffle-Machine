# Lumon Industries - Innie Task Scheduler

Welcome to the interpreter for the **Innie task execution system**. This scheduler manages concurrent work orders for severed employees, ensuring deterministic results and proper dependency resolution.

---

## System Architecture

The scheduler is built using an **Asynchronous Event-Loop** model. Instead of blocking the entire system when an Innie waits for data, each Innie operates as an independent, non-blocking worker process.

### Core Components

* **The Scheduler (`scheduler.js`):**
    * **Concurrency:** Uses `Promise.all` to start all Innie schedules simultaneously.
    * **Yielding Mechanism:** If an Innie encounters an unresolved dependency, it "yields" control back to the event loop using a small `setTimeout`. This allows other workers (Outies/Threads) to progress.
    * **Shift Management:** Implements a **Shift Stack** for nested loops. It tracks loop repetitions and manages the Program Counter ($PC$) to jump back to the start of a shift block until completion.

* **The Interpreter (`instructions.js`):**
    * **Dependency Resolution:** Intelligently parses instruction arguments to distinguish between raw integers and Innie IDs. This prevents `NaN` errors when an Innie references a colleague's output (e.g., `ADD HELLY`).
    * **Condition Engine:** Supports `ANY OF` and `ALL OF` logic with short-circuit evaluation, ensuring an Innie only proceeds when the data satisfies Lumon's strict requirements.

* **Deadlock Detection:**
    * The system includes a **Cycle Detector** based on Depth-First Search (DFS). If a circular dependency is found (e.g., Mark waits for Helly, Helly waits for Mark), the system automatically triggers the "Deadlock Protocol," setting both outputs to `-1` to ensure the workday eventually ends.

---

## Key Logic & Bug Fixes

### 1. The `NaN` (Not a Number) Fix
Originally, instructions like `ADD HELLY` failed because the system tried to treat "HELLY" as a number. The updated parser now checks the central registry:
1. Is it a list? (e.g., `[HELLY, MARK]`)
2. Is it a single Innie? (e.g., `MARK`)
3. Is it a raw value? (e.g., `10`)

### 2. Atomic Workday vs. Latest Product
To respect the "Latest Product" rule, `WAFFLE` updates the worker's visible state. If an Innie `WAFFLE`s inside a `SHIFT` loop, they commit their current work to the counter, allowing dependencies to always grab the most recent "finalized" value.



### 3. Short-Circuit Evaluation
For `ANY OF` conditions, we use `Array.prototype.some()`. For `ALL OF`, we use `Array.prototype.every()`. This ensures that as soon as a condition is determined, the Innie stops waiting and either proceeds or voids their work (`WELLNESS_CHECK`).

---

## How to Run

1. Ensure you have **Node.js** installed.
2. Run the scheduler via the command line:
   ```
   node index.js path/to/schedule.json
   ```

## Future Improvements & Scaling

To transition this prototype into a production-grade Lumon Department engine, the following architectural upgrades are proposed:

### 1. Event-Driven Dependency Signaling
Currently, the scheduler uses a "polling" mechanism (`setTimeout`). 
* **Improvement:** Implement a central `EventEmitter`. 
* **Benefit:** Innies would "subscribe" to their dependencies and remain completely idle (zero CPU usage) until a `WAFFLE` event is emitted. This removes the 1ms latency and scales to thousands of concurrent workers.

### 2. Multi-Core Optimization (Worker Threads)
For mathematically intensive work orders (massive `MULTIPLY` or `MODULO` operations):
* **Improvement:** Utilize Node’s `worker_threads` to offload computation to separate CPU cores.
* **The Production Pivot:** While Node.js is excellent for rapid prototyping and handling asynchronous I/O, a high-throughput, mission-critical environment would benefit from a **Low-Level Systems Language**.
    * *Why?* Systems-level languages allow for **Manual Memory Management** and provide more granular control over the hardware.
    * *Determinism:* In a system where work schedules must be perfectly consistent, removing the "stop-the-world" pauses associated with Garbage Collection (GC) is essential. A lower-level implementation ensures that dependency resolution and task switching happen with microsecond latency, providing the "Hard Real-Time" performance required for the Severed floor.

### 3. Distributed State Management
As the department grows beyond a single machine:
* **Improvement:** Move the Innie Registry from local memory to a distributed key-value store like **Redis**.
* **Benefit:** This allows Innies running on different server clusters to reference each other's work products, enabling a global "Severed Network."

### 4. Real-Time Visualization
* **Improvement:** A dashboard tracking Innie statuses: `AT_DESK` (Blocked/Waiting), `WORKING` (Executing), or `WAFFLED` (Finalized).
* **Benefit:** Essential for department supervisors to identify bottlenecks or "Macrodata Refinement" delays in real-time.

## Reading Materials

- Graph Theory: Depth-First Search (DFS) for cycle detection in Directed Acyclic Graphs (DAG).
- Compiler Design Basics: Concepts of a Program Counter (PC) and Instruction Parsing.
