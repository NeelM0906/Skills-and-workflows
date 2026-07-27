# Research digest — Opus 5, graph engineering, loop engineering

**Date:** 2026-07-26 · Backs the design of [workflows/forge](../workflows/forge/).

## Opus 5 vs Fable 5

| | Opus 5 (`claude-opus-5`) | Fable 5 (`claude-fable-5`) |
|---|---|---|
| Price | $5 / $25 per MTok | $10 / $50 per MTok |
| Thinking | On by default; can disable only at effort ≤ `high` | Always on, cannot disable |
| Best at | Workhorse agentic coding, code review (high precision *and* recall), multi-agent coordination | Hardest long-horizon problems, ambiguity, deep planning, orchestration, first-shot builds from full specs |
| Quirks | Delegates to subagents very readily — cap it | Over-prescriptive step-by-step prompts *reduce* quality |

## Best way to use Opus 5 (from Anthropic's official prompting guide)

1. **Complete spec up front** — the single biggest quality lever; ambiguity revealed mid-run costs tokens and quality.
2. **Delete verification instructions** — it self-verifies; "double-check your work" causes wasteful over-verification. Same for legacy harness verification steps.
3. **Effort:** start `high` (default); drop to `low`/`medium` liberally where quality holds; `xhigh` only for the hardest work. Effort controls thinking depth and how far it pushes through a task — *not* visible verbosity. Prompt for length explicitly.
4. **Cap subagents** — explicit guidance on when delegation is warranted, deterministic caps otherwise.
5. **Coverage-first review** — "only report high-severity issues" depresses recall; ask for everything with confidence + severity and filter in a separate pass.
6. **Scope discipline block** — it can widen task scope on its own; constrain: "Deliver what was asked, at the scope intended."

## Graph engineering (0xCodez, condensed)

The shape of the work is a graph: **nodes** are bounded agent jobs with schema contracts; **edges** are data dependencies. "And then" without data crossing is not an edge — cut it and run the nodes in parallel.

- **Diamond** is the workhorse topology: fan out → reduce (plain code, zero tokens) → synthesize.
- **Barriers** (`parallel()`) only when a stage needs the *whole* prior set (cross-set dedupe, early-exit on total). Otherwise `pipeline()` — no barrier, fast items don't idle behind slow ones.
- **Verifiers on edges:** adversarial (N skeptics try to refute, majority rules), perspective-diverse (distinct lenses catch failure modes redundancy can't), judge panels.
- **Cycles must converge:** loop-until-dry (stop after K empty rounds), and dedupe against everything *seen* — not just confirmed — or rejected findings reappear forever.
- **Edges are free:** never spawn an agent for flatten/dedupe/count plumbing.
- Source: https://x.com/0xCodez/status/2079165300625330317

## Loop engineering

Running an agent in a self-repeating build→test→diary→repeat cycle with convergence guarantees:

- **Fresh context per iteration** — forces all state into files; prevents context rot; makes runs resumable and auditable.
- **Tests as the objective function** — one command defines done; never weaken a test to reach green.
- **Diary + evidence files** (`progress.md`, `log.md`) — the run's memory and the human's audit trail.
- **Explicit stop conditions** — all green / K-dry / budget / all-parked. A loop that can't converge must run dry, not forever.
- **Park, don't stall** — human-decision blockers go to a questions file; the loop moves on.

## Sources

- [Prompting Claude Opus 5 (official)](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5)
- [Effort levels](https://platform.claude.com/docs/en/build-with-claude/effort)
- [Choosing the right model](https://platform.claude.com/docs/en/about-claude/models/choosing-a-model)
- [0xCodez — Graph Engineering with Claude](https://x.com/0xCodez/status/2079165300625330317)
