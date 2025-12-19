# Architecture & Logic Flow

## 1. Concurrency Model: Cooperative Multitasking
Instead of using heavy OS threads, we implemented an **Asynchronous Event Loop**. 
- Each Innie is a `Promise`.
- When an Innie is blocked by a dependency, it `yields` using `setTimeout(resolve, 1)`.
- This allows a single-threaded environment (Node.js) to simulate 1,000s of concurrent workers efficiently.

## 2. The Shift Stack (Looping)
To handle `SHIFT X TIMES`, we use a **Program Counter (PC)** and a **Stack**:
- **Entry:** Push the start position and remaining iterations onto a stack.
- **Exit:** If iterations remain, jump the PC back to the start. If not, pop the stack and continue.
- This prevents "Recursion Depth" errors and keeps memory usage low.

## 3. Deadlock Detection (DFS)
We treat the office as a **Directed Graph**:
- **Nodes:** Innies.
- **Edges:** "Waiting on" relationships.
- We run a **Depth-First Search (DFS)**. If we find a "back-edge" (a circle), we intervene and set the value to `-1`.