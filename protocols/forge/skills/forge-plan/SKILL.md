---
name: forge-plan
description: FORGE phase 2 — the blueprint. Use when /forge routes here or the user types /forge-plan. Explores the codebase, then produces forge/PLAN.md - small ordered tasks, each with a test contract ("run this, you'll see that"), plus the global objective function the loop will optimize.
---

# /forge-plan — The Blueprint

Turn BRIEF.md into a plan the night shift can execute without asking questions. Every task must be small, visible, and testable. The plan IS the exam sheet: a task without a test contract is not a task.

## Step 1 — Explore

Read `forge/BRIEF.md`. Then explore the codebase before writing a single task:

- Trace each touchpoint listed in the brief — read the actual code, not just filenames.
- For wide exploration (many files/modules), dispatch an Explore agent rather than reading everything into your own context.
- Identify the test setup: framework, how the suite runs, existing patterns to follow.
- Note conventions (style, structure, naming) — tasks must instruct the crew to match them.

If exploration contradicts the brief (a touchpoint doesn't exist, a constraint is impossible), STOP and surface it to the user before planning around it.

## Step 2 — Draft PLAN.md

```markdown
# PLAN — <task name>
- date: <ISO date>
- base branch: <branch>

## Objective function
Run: <the single command that defines done — full test suite + build/lint>
Green means: <what all-green proves>

## Tasks
- [ ] T1: <verb-first, one bounded job>  [P]?
      Files: <expected files touched>
      Test contract — Run: `<command>` → Expect: <observable result>
- [ ] T2: ...
      Depends on: T1
      Test contract — Run: ... → Expect: ...

## Out of scope reminders
<copied from BRIEF.md Scope OUT — the crew re-reads this every iteration>
```

### Task rules

- **Small:** each task is one bounded job a fresh-context agent finishes in a single iteration (~15–60 min of agent work). Too big → split.
- **Ordered by dependency, not by theme.** A task lists `Depends on:` only when it truly consumes another task's output — "and then" is not a dependency (the graph-engineering rule: no data crossing = no edge).
- **`[P]` marker:** tasks with no dependency between them AND disjoint file sets get `[P]` — the loop may run those as a parallel batch.
- **Test contract on every task:** `Run: <exact command> → Expect: <exact observable>`. Prefer automated tests; for UI/visual tasks the contract can be a screenshot check or a curl. TDD ordering inside a task is implied: the contract's test is written first and must fail before implementation.
- **First task is always the walking skeleton** when building something new: the thinnest end-to-end slice that proves the wiring, so every later task lands on something running.

### Rework (staged) variant

If STATE.md says `staged: true`: group tasks into **stages**, each independently shippable. Per stage add: `Gate: suite green before starting; suite green after; behavior unchanged (or changed exactly as specified)`. Each stage gets its own loop run in a git worktree.

### Bug variant

1–3 tasks max: make the committed failing test green; optional hardening ONLY if the user asked. Objective function = that test + full suite.

## Step 3 — Review with the user

Present the plan compactly (task titles + contracts). The user is checking: out-of-order steps, missing items, extra unnecessary items, wrong granularity. Revise until approved, then write `forge/PLAN.md`, update STATE.md (phase: handoff, next: /forge-handoff).

## Rules

- No speculative tasks — every task traces to a BRIEF success criterion or scope-IN item.
- No "refactor as we go" tasks unless the brief asked for them.
- Estimate honestly: tell the user roughly how many loop iterations this plan implies.
