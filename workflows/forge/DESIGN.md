# FORGE Protocol — Design Spec

**Date:** 2026-07-26
**Status:** Approved by user (Approach A with workflow graphs embedded)
**Decisions:** Skill + commands · Overnight loops by default · All nodes on Claude Opus 5 · All four lanes (feature, bug, rework, audit)

## Purpose

A single protocol that routes every coding task — new features, bug fixes, architecture rework, audits/research — through a phased, artifact-driven pipeline with a shared loop engine (loop engineering) and an adversarial fresh-eyes inspector (graph engineering). Inspired by "Mike's Software Factory" (phase view), 0xCodez's Graph Engineering course (graph view), and Anthropic's official Opus 5 prompting guidance.

## Non-goals

- No model tiering (user chose all-Opus 5).
- No new plugin/marketplace packaging — plain user-level skills in `~/.claude/skills/`.
- Not a replacement for git workflow rules; FORGE composes with existing CLAUDE.md rules.

## Architecture

### Artifacts (repo-local `forge/` directory)

`forge/` lives in the working repo but is **never committed** — it is per-user
working state (one person's ledger, diary, and parked questions), so the foreman
git-ignores it on creation (`.git/info/exclude` by default, `.gitignore` when the
whole team uses FORGE). Commits carry code and tests only.

| File | Written by | Purpose |
|---|---|---|
| `STATE.md` | every command | Foreman's ledger: lane, phase, next command, timestamps |
| `BRIEF.md` | /forge-brief | What & why, scope in/out, success criteria |
| `PLAN.md` | /forge-plan | Ordered small tasks, each with a test contract |
| `HANDOFF.md` | /forge-handoff | Signed work order: full spec, objective function, stop conditions, budget |
| `progress.md` | /forge-loop | Structured per-iteration diary |
| `log.md` | /forge-loop | Raw evidence: commands, test output |
| `QUESTIONS.md` | /forge-loop | Parked items needing a human decision |
| `REVIEW.md` | /forge-inspect | Confirmed inspector findings, ranked |
| `REPORT.md` | audit lane | Synthesized audit/research report |
| `GUIDE.md` | /forge-explain | Owner's manual + ASCII diagram |

### Command set (user-level skills)

- `/forge` — foreman: reads STATE.md, classifies lane for new tasks, routes to next command. Resumable at any time.
- `/forge-brief` — interview (one question at a time, recommendation each) → BRIEF.md.
- `/forge-plan` — codebase exploration + blueprint → PLAN.md with per-task test contracts ("Run X → see Y"), global objective function, `[P]` parallelizable markers.
- `/forge-handoff` — compiles HANDOFF.md; Claude asks its remaining questions BEFORE the run; user signs explicitly.
- `/forge-loop` — the night shift (see Loop Engine).
- `/forge-inspect` — launches the adversarial review workflow → REVIEW.md; triage gate (critical/high must be fixed).
- `/forge-audit` — audit lane: scope units → fan-out/verify/synthesize workflow (sweep or loop-until-dry modes) → REPORT.md.
- `/forge-explain` — GUIDE.md.

### Lanes

- **FEATURE:** brief → plan → handoff → loop → inspect.
- **BUG:** reproduce (evidence first) → isolate → committed failing test → loop (objective = green) → inspect-lite (1 lens + 1 skeptic).
- **REWORK:** map (audit fan-out for understanding) → 2–3 design options with tradeoffs, user picks → staged PLAN (each stage independently shippable, test-gated) → per-stage loop in a git worktree → full inspect per stage.
- **AUDIT:** scope → workflow graph (fan out one agent per unit → reduce in plain code → 3-vote verify → synthesize) → REPORT.md.

### Loop engine (loop engineering rules)

One iteration = one **fresh-context subagent** executing exactly one PLAN.md task. Main session acts as shift supervisor.

- Iteration: pick next unchecked task → fresh agent reads only `forge/*` + task → implement → run task's test contract + global objective → green: commit, tick task, diary → red: diary failure, retry once with failure output in context, still red: park in QUESTIONS.md and move on.
- **Stop conditions (any):** all tasks green · 2 consecutive iterations without progress (dry) · max-iteration cap from HANDOFF.md · all remaining tasks parked.
- **Never weaken a test to pass it** — a test change requires a diary justification that the test was wrong.
- **Park, don't stall.** Commit per green task. Diary + git history = shift report.
- `[P]` tasks touching disjoint files may run as one parallel batch (cap 4).
- Opus 5 tuning: complete spec up front in HANDOFF; no self-check instructions; hard subagent cap; scope-discipline block; autonomy block (no mid-run questions); grounded-progress-claims block.

### Inspector (embedded workflow graph)

Inputs: BRIEF.md + PLAN.md + `git diff <base>...HEAD` — never the builder's transcript. Four lenses (correctness, security, tests, simplicity) find coverage-first ("report everything with confidence + severity; a later pass filters"), plain-code dedupe, then 3 independent skeptics per finding (majority must fail to refute). Output: REVIEW.md ranked. Workflow scripts ship inside the skill directories and are invoked via `Workflow {scriptPath, args}`.

## Install layout

```
~/.claude/skills/forge{,-brief,-plan,-handoff,-loop,-inspect,-audit,-explain}/SKILL.md
~/.claude/skills/forge-inspect/inspect-workflow.js
~/.claude/skills/forge-audit/audit-workflow.js
```

## Error handling

- Missing STATE.md → foreman treats as new task.
- Corrupt/stale STATE.md → foreman reconstructs from which artifacts exist.
- Workflow agent failures resolve to null → `.filter(Boolean)`, fan-ins tolerate missing inputs.
- Loop hard-fails (objective command itself broken) → stop immediately, report, don't burn iterations.

## Testing / acceptance

- Dry-run acceptance: `/forge` on a fresh repo creates `forge/STATE.md` and routes correctly per lane keyword.
- Each skill updates STATE.md on exit (resumability invariant).
- Inspector workflow script parses (meta literal, no Date.now/Math.random) and returns `{confirmed: [...]}`.
