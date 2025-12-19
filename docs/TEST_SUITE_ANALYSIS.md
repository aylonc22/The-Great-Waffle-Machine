# Test Suite Analysis (11 Cases)

| Category | Tests | Description |
| :--- | :--- | :--- |
| **Arithmetic** | 1, 9 | Basic `ADD`, `MULTIPLY`, and `LOAD` operations. |
| **Concurrency** | 2, 5 | Multi-waffle timing and nested loop logic. |
| **Conditionals**| 3, 6, 8 | `ANY OF`, `ALL OF`, and `WELLNESS_CHECK` resets. |
| **Deadlocks** | 4, 10, 11| Circular dependencies and self-dependency checks. |
| **Advanced** | 6, 7 | Logical short-circuiting (skipping waits). |

**Key Highlight (Test 10):** Proves the scheduler is "Smart." If a condition is false, the Innie skips the dependency entirely, avoiding a potential deadlock.