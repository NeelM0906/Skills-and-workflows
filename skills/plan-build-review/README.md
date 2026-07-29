# plan-build-review — the Fable-Opus loop

A standing work loop for any coding task where **the models are the roles**: Fable (the main session) does all the thinking — intake, design, planning, the review pass, final verification — while Opus subagents are the hands (fresh-context implementers) and the adversary (ultracode red-team). The skeptic is always blind to the builder's rationalizations.

```
 Phase 1 — PLAN          Phase 2 — BUILD         Phase 3 — REVIEW
 ┌────────────────┐      ┌────────────────┐      ┌────────────────┐
 │ FABLE           │      │ OPUS × N        │      │ FABLE           │
 │ intake → design │─────▶│ workflow agents │─────▶│ reads the REAL  │
 │ → plan file →   │ plan │ 1 per task,     │ code │ diffs, refactors│
 │ user checkpoint │ file │ tests first,    │      │ trivia, flags   │
 └────────────────┘      │ schema'd results│      │ the substantial │
                          └────────────────┘      └───────┬────────┘
                                                          ▼
 Phase 5 — RECONCILE                          Phase 4 — ADVERSARIAL
 ┌────────────────┐                           ┌────────────────────┐
 │ FABLE           │                           │ OPUS red-team       │
 │ runs verifyCmd  │◀──────────────────────────│ attack each task →  │
 │ itself, rework  │  confirmed findings only  │ 3-lens refute panel │
 │ (max 1 round),  │                           │ → loop until dry    │
 │ reports         │                           └────────────────────┘
 └────────────────┘
```

## What's in the skill

- Fixed model assignments (Fable orchestrates, `model: 'opus'` on every implementer/finder/verifier) — deliberate, not adaptive.
- A plan format where every task is a self-contained contract (Files / Spec / Tests / Acceptance / Depends-on) — workflow agents have zero conversation context.
- Two ready Workflow templates: BUILD (parallel independent tasks, dependency-ordered sequential ones, skip-on-unmet-dependency) and ADVERSARIAL (red-team finders → 3-lens refute panel → loop-until-dry, deduped against everything seen).
- Rework rules (max one round per task, then report as unresolved) and a "common mistakes" list earned the hard way — vague briefs, trusted self-reports, builders grading their own homework.

## Install

```bash
./install.sh
```

Then in any Claude Code session running Fable: `/plan-build-review <task>`, or say "run this through the loop".

## plan-build-review vs FORGE

Both exist in this bank; they solve different sessions:

| | plan-build-review | [FORGE](../../workflows/forge/) |
|---|---|---|
| Session model | Requires a **Fable** main session (model tiering is the point) | Any model; user policy all-Opus |
| State | Conversation + a plan file | Repo-local `forge/` files (git-ignored, user-specific) — resumable across days |
| Attended? | Interactive with a user checkpoint, then runs | Built for signed-handoff **overnight** runs |
| Best for | A work item you'll see through in one sitting, with maximum scrutiny per token | Multi-day pipelines, walk-away loops, audits, and task routing (bug/feature/rework lanes) |

They compose: a FORGE plan can be executed through this loop when you're in a Fable session and want the tiered build + adversarial pass.
