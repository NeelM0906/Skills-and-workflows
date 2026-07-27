---
name: forge-handoff
description: FORGE phase 3 — the work order. Use when /forge routes here or the user types /forge-handoff. Compiles forge/HANDOFF.md (the complete signed spec for the overnight loop), asks Claude's remaining questions BEFORE the run, and gets the user's explicit sign-off.
---

# /forge-handoff — The Work Order

The night crew asks its questions BEFORE you go to bed, not at 3am. This phase compiles everything the loop needs into one self-contained work order, resolves every remaining ambiguity NOW, and gets an explicit signature.

Opus 5 does its best work from a complete specification given up front — ambiguity revealed mid-run costs tokens and quality. HANDOFF.md is that specification.

## Step 1 — Ask YOUR questions

Re-read BRIEF.md and PLAN.md as if you were the crew seeing them cold. List every question a fresh agent would hit mid-task: unclear acceptance details, missing credentials/config, "which of these two patterns", environment assumptions. Ask them all now (batch them — this is the one phase where batching beats one-at-a-time). Fold the answers into the HANDOFF.

If there are zero questions, say so explicitly — that's a claim about the plan's completeness, so make it only after actually re-reading both files.

## Step 2 — Compile HANDOFF.md

```markdown
# HANDOFF — <task name>
- date: <ISO date>
- signed: PENDING
- base branch: <branch>   worktree: <path or "none">

## Mission
<3-6 sentences: complete task statement. Assume the reader has NOT seen the
conversation — this must stand alone. Include the why, not just the what.>

## Objective function
Run: <command>
All green = done. Never weaken a test to make it pass; if a test is wrong,
diary the justification and flag it in QUESTIONS.md.

## Budget & stop conditions
- max iterations: <N — default: task count + 3>
- stop when ANY: all tasks green | 2 consecutive iterations with no progress
  (dry) | max iterations hit | all remaining tasks parked
- on stop: write the shift report (see forge-loop) and END. Do not keep trying harder.

## Operating rules for the crew
- You are operating autonomously. The user is asleep and cannot answer
  questions. For reversible actions within the mission, proceed. Anything
  needing a human decision goes to forge/QUESTIONS.md — park it and move to
  the next task. Never stall.
- Deliver what was asked, at the scope intended. Don't add features,
  refactors, or abstractions beyond the task. Scope OUT list is law.
- Do not delegate to subagents except: one Explore agent for a wide search,
  max 2 per iteration. Never use subagents to verify or double-check work.
- Before reporting progress, audit each claim against a tool result from this
  session. If tests fail, say so with the output. Never claim green without
  having run the objective function.
- Commit per green task: `<type>: <task title> (T<n>)`.
- Match existing code conventions; comment density and idiom of the
  surrounding code.

## Environment notes
<how to run the app/tests, env vars available, anything discovered in Step 1>

## Answered questions
<Q/A pairs from Step 1 — so the crew never re-asks>
```

## Step 3 — Signature

Show the user the compiled HANDOFF.md and ask them to read it and reply with an explicit approval ("signed" / "approved" / "go"). Do NOT proceed on silence or on an ambiguous reply. On signature: set `signed: <date>` in the file, update STATE.md (phase: loop, next: /forge-loop), and tell the user: run `/forge-loop` (optionally under `/loop` for a true multi-hour unattended run).

## Rules

- HANDOFF.md must be self-contained — the loop's agents read ONLY forge/ files, never this conversation.
- Deliberately absent: "verify your work", "double-check", "be thorough" — Opus 5 self-verifies, and those instructions cause wasteful over-verification. Do not add them.
- If the user edits scope during signing, propagate the change back into BRIEF.md and PLAN.md before signing — the three files must never disagree.
