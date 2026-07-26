---
name: forge-audit
description: FORGE audit lane — graph fan-out sweeps. Use when /forge routes here or the user types /forge-audit, for security sweeps, dependency audits, codebase mapping/understanding, "find all X" hunts, and research questions over a codebase. Fan out one agent per unit, verify findings adversarially, synthesize forge/REPORT.md. Supports sweep (known units) and until-dry (unknown-size discovery) modes.
---

# /forge-audit — The Graph Lane

Breadth no single context can hold: one bounded agent per unit, plain-code edges, verifiers before anything reaches the report. This lane is pure graph engineering.

## Step 1 — Scope (code lists the units, not an agent)

Decide the unit of fan-out with the user if not obvious: route files, modules, dependencies, endpoints, claims. Then enumerate units with cheap deterministic commands (`ls`, `grep -l`, glob, manifest parse) — enumeration is an edge, not a node; spend zero tokens on it.

Pick the mode:
- **sweep** — the unit list is known and complete up front (audit every route file).
- **until-dry** — size unknown; findings reveal more work (bug hunts, "find all usages of a pattern you discover as you go"). The graph loops until 2 consecutive rounds surface nothing new.
- **understanding** — sweep variant where the per-unit question is "map this: responsibilities, dependencies in/out, risks" and there is no verify stage (maps aren't adversarial claims). Used by the REWORK lane.

Sanity-check scale with the user when units > ~25 (that's > 25 agents in round one).

## Step 2 — Launch

Invoke the Workflow tool with `scriptPath` = `<this skill's base directory>/audit-workflow.js` and:

```json
args: {
  "mode": "sweep" | "until-dry" | "understanding",
  "units": ["src/routes/a.ts", "..."],
  "question": "<the per-unit question, e.g. 'find every place this route handles a request without an auth check'>",
  "context": "<2-6 lines of repo/task context every agent needs>"
}
```

Graph shape:

```
sweep:        units ──fan out──▶ find (schema'd) ──reduce (code)──▶ 3-vote verify ──▶ confirmed
until-dry:    round: finders fan out ──▶ fresh = found − SEEN ──▶ verify fresh ──▶
              confirmed += survivors; loop while fresh ≠ ∅ (dry after 2 empty rounds)
              (dedupe against everything SEEN, not just confirmed — otherwise
               rejected findings reappear every round and the loop never dries)
understanding: units ──fan out──▶ map (schema'd) ──▶ merge (code) — no verify
```

## Step 3 — Synthesize REPORT.md

Feed the confirmed findings (or maps) to ONE synthesis pass — you can do this yourself in the main session. Write `forge/REPORT.md`:

```markdown
# REPORT — <audit name> — <ISO date>
- mode: ... · units: N · raw findings: X · confirmed: Y (Z refuted)

## Executive summary
<3-6 sentences, plain prose, worst-first>

## Confirmed findings (ranked)
### [SEVERITY] <summary> — <unit>
- evidence: <what the verifier confirmed>
...

## Coverage
<which units were scanned; any that failed/were skipped — no silent gaps>
```

Update STATE.md (phase: done). Deliver the executive summary in your reply, outcome first.

## Rules

- Every finder returns schema'd output — a node without a contract can't be wired into a graph.
- Fan-ins tolerate missing inputs (`.filter(Boolean)`); a failed unit is listed in Coverage, never silently dropped.
- Reduce steps (flatten, dedupe, count) are plain code — never spawn an agent for plumbing.
- Don't soften finder prompts with "only report serious issues" — coverage first, skeptics filter.
