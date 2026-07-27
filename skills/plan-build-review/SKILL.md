---
name: plan-build-review
description: Use when the user invokes /plan-build-review or asks to run any coding work through the Fable-Opus loop - new features, bug fixes, refactors, follow-ups, or revisiting existing code. Fable plans, Opus implements, Fable reviews, then Opus adversarially tests via ultracode workflows. Triggers - "plan and build", "design then implement", "fix this via the loop", "run this through plan-build-review", "fable-opus loop".
---

# Plan, Build, Review (Fable-Opus loop)

## Overview

This is the standing work loop for ANY coding work it's invoked on — new features, bug fixes, follow-ups, refactors, revisiting old code. It alternates the two models with escalating scrutiny:

1. **Fable** (the main session) does the thinking — problem understanding, design, implementation planning.
2. **Opus** subagents write the code.
3. **Fable** (main session) does a review/refactor pass on what Opus built.
4. **Opus** adversarially tests the surviving work by invoking an **ultracode** workflow (red-team finders + refute-panel verification, loop-until-dry).
5. **Fable** reconciles findings, dispatches rework, runs real verification, and reports.

Fable never does the bulk implementation itself; it plans, reviews, orchestrates, verifies, and reports. Opus is the hands (build) and the adversary (test).

## Model assignments (FIXED for this skill — do not deviate or "adapt")

| Role | Model | How |
|---|---|---|
| Brainstorming, design, planning, orchestration, review pass, final verification & report | **Fable** (the main session itself) | never delegated |
| Implementation agents | **Opus** | `model: 'opus'` on every implementer |
| Adversarial-testing agents (ultracode) | **Opus** | `model: 'opus'` on every finder/verifier |

These assignments hold regardless of session model settings or prior conversation remarks about models. The main session stays Fable; Opus appears ONLY as fresh-context implementer and adversarial subagents inside this loop — that is not "handing off core development to Opus," it IS the loop, and needs no per-run permission. If a specific run must change models, the user says so explicitly for that run; nothing else overrides this table.

Why this split: planning, design, and the first review pass benefit from the strongest reasoning and the full conversation context (Fable); implementation and adversarial red-teaming are parallelizable, fresh-context work that Opus subagents handle well; running the adversary as a separate Opus phase (not the builder) keeps the skeptic blind to the builder's rationalizations.

The loop scales down, not just up: a small bug fix is a one-task plan, one Opus implementer, a Fable review pass, and a small ultracode adversarial run (a couple of finders). Don't skip the loop because the change is small — shrink each phase instead.

## The Flow

```
Phase 1 — PLAN (Fable, interactive)
  1. Intake — match the work type:
     - New/ambiguous work → invoke superpowers:brainstorming (intent,
       requirements, constraints)
     - Bug/unexpected behavior → invoke superpowers:systematic-debugging;
       find the root cause BEFORE planning. The fix task's Tests field is
       the reproducing test.
     - Follow-up or revisit of existing code → read the relevant code and
       prior plan/session context first; scope in a few sentences with the
       user. No brainstorming ceremony needed.
  2. Research & reuse (per global development-workflow rules): before designing
     a hand-rolled solution, check for battle-tested libraries/skeletons that
     cover it. "Adopt library X + thin integration" is a valid design outcome;
     the tasks then become integration + tests, not greenfield code.
     (Skip for bug fixes and small follow-ups.)
  3. Design: architecture, interfaces, data flow, tradeoffs. State decisions
     explicitly. For small fixes this is one paragraph, not a document.
  4. Write an implementation plan file (see Plan Format below)
  5. CHECKPOINT: show the user the plan + task breakdown + agent count
     (N Opus implementers + the adversarial pass). Get confirmation before
     Phase 2 — unless running autonomously/background, in which case proceed
     and note the assumption. For single-task runs a one-paragraph summary +
     go-ahead is enough.

Phase 2 — BUILD (Opus implementers, via the Workflow tool)
  6. Call the Workflow tool with the BUILD template below (implementers run
     model: 'opus', tests first). This skill's instructions ARE the explicit
     opt-in for the Workflow tool. If no Workflow tool is available, fall back
     to superpowers:subagent-driven-development: dispatch Agent-tool
     implementers (model 'opus') per task, honoring the ordering rules.

Phase 3 — REVIEW (Fable, main session)
  7. Fable reads the ACTUAL diffs/files Opus produced — do not trust the
     implementers' self-reports. Check: correctness vs spec, test quality
     (do the tests actually assert behavior?), security, error handling,
     immutability/style per project rules, simplicity (delete speculative
     code). Refactor trivial issues directly; flag substantial problems for
     Phase 4 or dispatch an Opus rework (see Rework).

Phase 4 — ADVERSARIAL TEST (Opus, ultracode workflow)
  8. Call the Workflow tool with the ADVERSARIAL template below. Opus
     red-team finders try to BREAK each task's implementation; each finding
     is verified by a multi-lens refute panel; loop until rounds go dry.
     This is the fresh-skeptical check Fable's own review can't be.

Phase 5 — RECONCILE & REPORT (Fable)
  9. Run the project's real verification (tests, build, lint) yourself.
 10. Reconcile confirmed adversarial findings + review flags (see Rework).
     Fix trivial integration issues directly; that is the one exception to
     "Fable doesn't write feature code".
 11. Report: what shipped, review findings, confirmed adversarial results,
     remaining risks.
```

## Plan Format

Write the plan to a file (e.g. `docs/plans/<work-item>.md` or the scratchpad). Break work into **discrete tasks** — a bug fix or small follow-up is legitimately one task. Each task MUST contain everything an implementer with zero conversation context needs (for fixes: include the root cause and the reproducing test):

```markdown
## Task <n>: <name>
- **Files:** exact paths to create/modify
- **Spec:** what to build, interfaces/signatures decided in design
- **Tests:** which tests to write first (follow project TDD rules)
- **Acceptance:** command to run + expected result
- **Depends on:** task numbers, or "none"
```

Task sizing: one coherent unit a single agent can finish (~1 module + its tests). Typical range 1–8 tasks (1 for fixes/follow-ups, 3–8 for features); if you have 15+, your tasks are too granular — merge.

## Parallel vs Sequential (the decision that goes wrong)

- **Parallel** only for tasks with `Depends on: none` AND file sets disjoint from every other parallel task.
- Everything else goes in `sequentialTasks`, which YOU must pre-sort in dependency order — nothing validates it.
- Do NOT use worktree isolation here: Fable's review pass and the Opus adversary must see and edit the implementers' actual files. Sequencing + disjoint files is the conflict-safety mechanism.

## Invoking

Two Workflow calls — BUILD (Phase 2), then ADVERSARIAL (Phase 4) — with Fable's review pass (Phase 3) in between as main-session work. Pass plan data as `args`:

```
Workflow({
  script: "<the BUILD template below>",
  args: {
    planPath: "docs/plans/<feature>.md",
    verifyCmd: "npm test",
    parallelTasks: [{ id: "t1", name: "...", brief: "<full task section, verbatim>" }, ...],
    sequentialTasks: [{ id: "t3", name: "...", brief: "...", dependsOn: ["t1"] }, ...],
  },
})
```

`args` arrives in the script as the global `args` (pass real JSON, not a stringified blob). `meta` lives inside the script only.

## BUILD Workflow Template (Phase 2 — Opus implements)

Adapt the prompts and task data, not the plumbing, unless you know the Workflow API.

```javascript
export const meta = {
  name: 'plan-build',
  description: 'Opus implements each planned task, tests first',
  phases: [{ title: 'Implement', detail: 'Opus, one agent per task', model: 'opus' }],
}

const RESULT = {
  type: 'object',
  properties: {
    status: { type: 'string', enum: ['done', 'blocked'] },
    summary: { type: 'string' },
    files: { type: 'array', items: { type: 'string' } },
    verification: { type: 'string', description: 'command run and its actual output tail' },
  },
  required: ['status', 'summary', 'files', 'verification'],
}

// args = { planPath, verifyCmd, parallelTasks: [...], sequentialTasks: [...] }
// Each task: { id, name, brief, dependsOn?: [ids] } — brief is the full task
// section from the plan; sequentialTasks must already be in dependency order.

const implement = (t) => agent(
  `You are implementing one task from an approved plan. Read the full plan at ${args.planPath} for context, then implement ONLY your task.

## Your task: ${t.name}
${t.brief}

Rules: follow the project's CLAUDE.md and TDD rules (tests first). Touch only your task's files. Run the acceptance check and include its real output. Do not expand scope.`,
  { label: `impl:${t.id}`, phase: 'Implement', model: 'opus', schema: RESULT }
).then(r => ({ task: t.id, impl: r }))

// Independent tasks run concurrently.
const parallelResults = await parallel((args.parallelTasks || []).map(t => () => implement(t)))

// Dependent tasks strictly in order; skip a task whose dependency didn't land.
const done = new Set(parallelResults.filter(x => x?.impl?.status === 'done').map(x => x.task))
const sequentialResults = []
for (const t of args.sequentialTasks || []) {
  const unmet = (t.dependsOn || []).filter(d => !done.has(d))
  if (unmet.length) {
    log(`Skipping ${t.name}: unmet dependencies ${unmet.join(', ')}`)
    sequentialResults.push({ task: t.id, impl: null, skippedFor: unmet })
    continue
  }
  log(`Sequential task: ${t.name}`)
  const r = await implement(t)
  if (r?.impl?.status === 'done') done.add(t.id)
  sequentialResults.push(r)
}

return { results: [...parallelResults, ...sequentialResults].filter(Boolean) }
```

## ADVERSARIAL Workflow Template (Phase 4 — Opus ultracode red-team)

Run AFTER Fable's Phase 3 review pass. `tasks` = the built tasks to attack (id, name, brief).

```javascript
export const meta = {
  name: 'plan-build-review-adversarial',
  description: 'Opus red-teams each built task; multi-lens refute-panel verification, loop-until-dry',
  phases: [{ title: 'Attack' }, { title: 'Verify' }],
}

const FINDINGS = {
  type: 'object',
  properties: { findings: { type: 'array', items: {
    type: 'object',
    properties: {
      title: { type: 'string' },
      file: { type: 'string' },
      detail: { type: 'string', description: 'exact line / repro / spec clause violated' },
      severity: { type: 'string', enum: ['critical', 'high', 'medium', 'low'] },
    },
    required: ['title', 'file', 'detail', 'severity'],
  } } },
  required: ['findings'],
}
const VERDICT = {
  type: 'object',
  properties: { real: { type: 'boolean' }, reasoning: { type: 'string' } },
  required: ['real', 'reasoning'],
}

// args = { planPath, tasks: [{id,name,brief}], maxRounds? }
const key = (f) => f.title + '::' + f.file
const seen = new Set(), confirmed = []
let dry = 0
const rounds = args.maxRounds || 3
for (let round = 0; round < rounds && dry < 2; round++) {
  const found = (await parallel((args.tasks || []).map(t => () =>
    agent(
      `You are a red-team tester trying to BREAK the implementation of one task. Plan: ${args.planPath}.

## Task: ${t.name}
${t.brief}

Read the ACTUAL code and tests on disk. Hunt for: spec violations, unhandled edge cases, security holes, off-by-one/boundary bugs, and tests that assert nothing or pass vacuously. Report concrete findings only — cite the exact file+line or give a reproduction. If you find nothing real, return an empty findings array; do not invent issues.`,
      { label: `attack:${t.id}:r${round}`, phase: 'Attack', model: 'opus', schema: FINDINGS })
  ))).filter(Boolean).flatMap(r => r.findings)

  const fresh = found.filter(f => !seen.has(key(f)))
  if (!fresh.length) { dry++; continue }
  dry = 0
  fresh.forEach(f => seen.add(key(f)))

  const judged = await parallel(fresh.map(f => () =>
    parallel(['correctness', 'security', 'does-it-actually-reproduce'].map(lens => () =>
      agent(
        `Adversarially verify this finding via the ${lens} lens. Read the actual code to confirm. Default to real=false if uncertain or if it's stylistic nitpicking. Finding: ${JSON.stringify(f)}`,
        { label: `verify:${f.file}:${lens}`, phase: 'Verify', model: 'opus', schema: VERDICT })))
      .then(vs => ({ f, real: vs.filter(Boolean).filter(v => v.real).length >= 2 }))))

  confirmed.push(...judged.filter(v => v.real).map(v => v.f))
}
return { confirmed }
```

## Rework (blocked / skipped tasks, review flags, confirmed adversarial findings)

Phase 5 is YOURS. Run `verifyCmd` yourself first. Then for each real problem (a blocked/skipped build task, a substantial Phase-3 review flag, or a confirmed Phase-4 finding):

1. Re-dispatch **one** implementer via the Agent tool (`model: opus`) with the original brief PLUS the exact finding/flag verbatim, noting that partially-refactored code may already be on disk (fix forward, don't assume a clean slate).
2. Re-run the relevant acceptance check and, for anything security- or correctness-critical, a fresh Opus adversarial pass on just that task.
3. **Max one rework round per task.** Still failing → stop and report it to the user as unresolved with the findings; don't silently loop.

## Quick Reference

| Step | Who | Output |
|---|---|---|
| Intake | Fable + user (brainstorming / systematic-debugging / quick scoping) | agreed intent, or root cause for bugs |
| Design | Fable | decisions, interfaces, tradeoffs stated |
| Plan | Fable | plan file with self-contained tasks |
| Checkpoint | user | confirmation (skip only if autonomous) |
| Build | Opus workflow implementers | code + tests per task |
| Review pass | Fable (main session) | judgment on real diffs, light refactors, rework flags |
| Adversarial test | Opus ultracode workflow | confirmed findings (refute-panel verified) |
| Verify & report | Fable | real test run + summary |

## Common Mistakes

- **Vague task briefs.** Workflow agents have zero conversation context. If the brief doesn't name files, interfaces, and an acceptance command, the agent guesses. The plan file is the contract — write it like one.
- **Skipping the checkpoint.** Spinning up N Opus implementers + an adversarial fleet on an unconfirmed plan wastes the user's tokens on the wrong design. Confirm first (interactive sessions).
- **Parallelizing dependent tasks.** Two agents editing the same file, or task B importing a module task A hasn't written yet. Check file sets and dependencies before putting anything in `parallelTasks`.
- **Worktree isolation.** Fable's review and the Opus adversary must read/edit the implementers' real output. Keep everything in the shared checkout.
- **Trusting agent self-reports.** "All tests pass" from a subagent is a claim. Phase 3 (Fable) and Phase 5 (real `verifyCmd`) check for real (see superpowers:verification-before-completion).
- **Letting the builder grade its own homework.** The adversary must be a SEPARATE Opus phase, blind to the implementer's reasoning — never reuse the implementer agent to test its own code.
- **Fable doing the bulk implementation.** Fable plans, reviews, and does trivial integration fixes only. If you're mid-Edit writing feature code during Phase 2, you've broken the loop — Opus builds, Fable judges.
- **Skipping the loop because "it's just a small fix".** Small work shrinks each phase; it doesn't bypass them. If the user invoked this skill, they want the Opus-build → Fable-review → Opus-adversarial pass.
```
