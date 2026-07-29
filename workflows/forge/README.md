# FORGE — a phased, artifact-driven coding protocol for Claude Code

One protocol for every coding task. `/forge` classifies the task into a lane, walks it through phase commands with signed artifacts, runs an **overnight loop engine** (fresh-context agent per task, tests as the objective function, explicit convergence rules), and finishes with an **adversarial fresh-eyes inspector** (coverage-first finders, 3-vote skeptics) built as a Claude Code Workflow graph.

Built from three sources: Anthropic's official Opus 5 prompting guidance, "Mike's Software Factory" (the phase view), and 0xCodez's Graph Engineering course (the graph view). See [DESIGN.md](DESIGN.md) for the approved spec.

## The whole thing on one page

```
                              ┌──────────────────────────────┐
                              │     /forge  (the foreman)     │
                              │  reads forge/STATE.md — you   │
                              │  can leave for 3 days, come   │
                              │  back, and it knows the step  │
                              └───────────────┬──────────────┘
            ┌──────────────┬──────────────────┼──────────────────┐
            ▼              ▼                  ▼                  ▼
     ╔═══ FEATURE ═══╗ ╔══ BUG ═══╗   ╔══ REWORK ══╗   ╔═══ AUDIT ════╗
     ║ /forge-brief  ║ ║reproduce ║   ║ map (audit ║   ║ /forge-audit ║
     ║  interview,   ║ ║ evidence ║   ║  fan-out)  ║   ║ scope units  ║
     ║  1 Q at a time║ ║  first   ║   ║     ▼      ║   ║ (plain code) ║
     ║      ▼        ║ ║    ▼     ║   ║ 2-3 design ║   ║      ▼       ║
     ║ /forge-plan   ║ ║ isolate  ║   ║  options,  ║   ║ fan out:     ║
     ║  tasks + test ║ ║    ▼     ║   ║  you pick  ║   ║ 1 agent/unit ║
     ║  contract each║ ║ failing  ║   ║     ▼      ║   ║      ▼       ║
     ║      ▼        ║ ║ test,    ║   ║ staged plan║   ║ reduce (code,║
     ║ /forge-handoff║ ║ committed║   ║ worktrees, ║   ║  0 tokens)   ║
     ║  Q&A BEFORE   ║ ║          ║   ║ test gates ║   ║      ▼       ║
     ║  bed, you SIGN║ ║          ║   ║            ║   ║ 3-vote verify║
     ╚═══════╤═══════╝ ╚════╤═════╝   ╚═════╤══════╝   ║      ▼       ║
             │              │               │          ║  REPORT.md   ║
             └──────────────┴───────┬───────┘          ╚══════════════╝
                                    ▼
                   ┌─────────────────────────────────┐
                   │   /forge-loop — THE NIGHT SHIFT  │
                   │  fresh agent × one task × loop:  │
                   │  test-first → build → objective  │
                   │  green→commit+diary  red→retry×1 │
                   │  still red→PARK, never stall     │
                   │  STOP: green | 2-dry | budget    │
                   └────────────────┬────────────────┘
                                    ▼
                   ┌─────────────────────────────────┐
                   │  /forge-inspect — FRESH EYES     │
                   │  4 lenses find EVERYTHING →      │
                   │  3 skeptics try to kill each →   │
                   │  survivors → REVIEW.md →         │
                   │  crit/high fixed, re-inspect     │
                   └─────────────────────────────────┘
```

## Install

```bash
./install.sh
```

Copies the eight skill directories into `~/.claude/skills/`. Existing `forge*` skills are overwritten (this repo is the source of truth).

## Quickstart

```
cd your-project          # any repo
/forge add magic-link login
```

The foreman creates `forge/` (the audit trail: STATE.md, BRIEF.md, PLAN.md, HANDOFF.md, progress.md, log.md, QUESTIONS.md, REVIEW.md) and walks you through the lane. **`forge/` is user-specific and never gets pushed** — see below. You read HANDOFF.md, reply "signed", run `/forge-loop` — or `/loop /forge-loop` for a true walk-away overnight run — and wake up to commits per green task, a diary, parked questions, and an adversarial review.

Other entrances:

```
/forge fix: TypeError on checkout      → BUG fast lane (repro → failing test → short loop)
/forge rework the storage layer        → REWORK (map → options → staged, worktree-isolated)
/forge audit routes for missing auth   → AUDIT (graph fan-out + 3-vote verify → REPORT.md)
/forge                                 → "where was I?" — resumes any in-flight task
```

## `forge/` is yours — keep it out of the repo

The `forge/` directory FORGE creates in your project is **user-specific working state**, not a project deliverable: your task ledger, your night-shift diary, your parked questions. Git-ignore it and never push it.

The foreman does this for you when it creates `forge/`, defaulting to the local-only exclude file so it does not touch a file your team shares:

```bash
echo 'forge/' >> .git/info/exclude   # local to your clone, never pushed
```

If everyone on the team uses FORGE, put it in the shared ignore list instead — that one *is* a committed change:

```bash
echo 'forge/' >> .gitignore
```

Already committed a `forge/` directory by accident? `git rm -r --cached forge/` untracks it while leaving your files on disk.

## Command reference

| Command | Phase | Artifact |
|---|---|---|
| `/forge` | Router / resume | `forge/STATE.md` |
| `/forge-brief` | Interview (1 question at a time, recommendation each) | `BRIEF.md` |
| `/forge-plan` | Blueprint: small tasks, each with a test contract "Run X → see Y" | `PLAN.md` |
| `/forge-handoff` | Work order; Claude asks its questions BEFORE the run; you sign | `HANDOFF.md` |
| `/forge-loop` | Night shift (loop engine) | `progress.md`, `log.md`, `QUESTIONS.md` |
| `/forge-inspect` | Adversarial fresh-eyes review (Workflow graph) | `REVIEW.md` |
| `/forge-audit` | Graph fan-out sweeps: `sweep`, `until-dry`, `understanding` modes | `REPORT.md` |
| `/forge-explain` | Owner's manual, like-you're-10 + ASCII diagram | `GUIDE.md` |

## Load-bearing decisions

- **Fresh context per iteration.** Each loop iteration is a new agent reading only `forge/*` files — state lives on disk, not in a rotting context window. That's what makes runs auditable, resumable, and wrappable in `/loop`.
- **Explicit convergence.** The loop stops on: all green, 2 consecutive dry iterations, iteration budget, or all tasks parked. Tests can never be weakened to pass; blockers get parked in QUESTIONS.md instead of stalling the shift.
- **Opus 5 tuning baked into the prompts.** Complete spec up front in HANDOFF.md; zero "double-check your work" language anywhere (Opus 5 self-verifies — instructing it causes waste); hard subagent caps; scope-discipline and grounded-evidence blocks in every crew prompt.
- **Graphs where they pay.** The inspector and audit lanes are real Workflow scripts: schema'd nodes, plain-code edges (zero tokens), verifiers before anything reaches a report, and until-dry cycles that dedupe against everything *seen* — not just confirmed — so they actually converge.

## Tuning knobs

- Skeptic strictness: the 2-of-3 vote threshold and lens prompts in [skills/forge-inspect/inspect-workflow.js](skills/forge-inspect/inspect-workflow.js).
- Loop budget default: `task count + 3`, set per-run in HANDOFF.md.
- Parallel batch cap (4) and per-round fan-out bound (24): in `forge-loop/SKILL.md` and `forge-audit/audit-workflow.js`.
