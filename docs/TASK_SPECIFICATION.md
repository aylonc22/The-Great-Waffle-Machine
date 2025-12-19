# Lumon Industries: Innie Task Scheduler Specification

## Project Overview
An interpreter for the Innie task execution system. Tasks execute concurrently in a severed environment. 

## Key Logic Rules
- **Atomic Workday:** No partial work is visible until a `WAFFLE` command is issued.
- **Dependency Resolution:** Innies wait at their desks if they reference data not yet finalized.
- **Latest Product Semantics:** If multiple `WAFFLE` commands occur (e.g., in a loop), waiting Innies receive only the most recent value.
- **Deadlock Protocol:** Circular dependencies result in a mandatory value of `-1`.

## Success Criteria
1. Parse work schedule JSON.
2. Concurrent execution without race conditions.
3. Accurate short-circuit evaluation for `ANY OF` / `ALL OF`.
4. Deterministic results.