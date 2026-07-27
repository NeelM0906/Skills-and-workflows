---
name: forge-inspect
description: FORGE phase 5 — the inspector. Use when /forge routes here or the user types /forge-inspect. Launches an adversarial fresh-eyes review workflow (4 lenses find coverage-first, 3-vote skeptics verify each finding) over the diff, producing forge/REVIEW.md. Supports mode lite for the bug lane.
---

# /forge-inspect — Fresh Eyes

The inspector never met the builders. Reviewers see BRIEF.md, PLAN.md, and the diff — **never** the build conversation or the crew's diary reasoning. Their job is to BREAK the work; a separate verification pass filters their findings, so they report everything.

## Step 1 — Assemble inputs

1. Determine the diff base: the `base branch` from PLAN.md/HANDOFF.md. Confirm `git diff <base>...HEAD --stat` is non-empty.
2. Build a compact context string: the BRIEF's success criteria + scope OUT list + the PLAN's task titles (≤ 40 lines). This is the reviewers' spec — not the whole files.
3. Mode: `full` (default) or `lite` (bug lane, or if the user says lite / the diff is < ~50 lines).

## Step 2 — Launch the workflow

Invoke the Workflow tool with `scriptPath` = `<this skill's base directory>/inspect-workflow.js` and:

```json
args: {
  "base": "<base branch or ref>",
  "context": "<the compact spec string>",
  "mode": "full" | "lite"
}
```

The graph: 4 lenses (correctness, security, tests, simplicity) fan out and each reviews the diff coverage-first → plain-code dedupe (zero tokens) → 3 independent skeptics per finding try to refute it → only findings surviving ≥2 of 3 pass. `lite` mode runs 1 lens (correctness) and 1 skeptic.

While it runs, you may keep working; when the result arrives, proceed.

## Step 3 — Write REVIEW.md and triage

```markdown
# REVIEW — <ISO date>
- diff: <base>...HEAD (<n> files)
- mode: full|lite  ·  raw findings: <x>  ·  confirmed: <y>

## Confirmed findings (ranked)
### 1. [CRITICAL|HIGH|MEDIUM|LOW] <summary>  — <file>:<line>
- failure scenario: <concrete inputs/state → wrong outcome>
- skeptic votes: <2/3 or 3/3 survived>
...
```

Triage gate:
- **CRITICAL / HIGH:** must be fixed. Add them as tasks to PLAN.md and run a short `/forge-loop` (budget = finding count + 1), then re-inspect in `lite` mode.
- **MEDIUM:** present to the user — fix now or log as follow-ups.
- **LOW:** list them; do not fix unless asked.

When the gate passes: update STATE.md (phase: done), and summarize — outcome first, in plain sentences.

## Rules

- Never soften the finder prompts with "only report important issues" — literal severity filters depress recall on Opus 5. Coverage first, filter with skeptics.
- The skeptics' default is refuted — a finding must be confirmable against the actual diff to survive.
- If the workflow returns zero confirmed findings, say so plainly and note how many raw findings were killed — "0 confirmed of 14 raw" is evidence of scrutiny; "0 of 0" is evidence of a too-small diff or a broken run, so check which.
