# Skills & Workflows Bank

A bank of agentic workflows, protocols, skills, and tooling advancements for Claude Code. Two top-level shelves, mirroring the repo name:

- **`skills/`** — standalone skills: one capability, one `SKILL.md`, drop-in installable.
- **`workflows/`** — multi-skill systems and orchestration pipelines: phased protocols, workflow graphs, loop engines.

Each entry is self-contained: its own README, design doc where applicable, install script, and the skill/workflow files themselves.

## Index

| Entry | Shelf | What it is |
|---|---|---|
| [workflows/forge](workflows/forge/) | Workflow (8 skills + 2 workflow graphs) | The FORGE coding protocol: routes every coding task (feature, bug, rework, audit) through a phased pipeline with an overnight loop engine and an adversarial fresh-eyes inspector |
| [skills/plan-build-review](skills/plan-build-review/) | Skill (with embedded workflow templates) | The Fable-Opus loop: Fable plans and reviews, Opus subagents implement, then an Opus ultracode red-team adversarially tests — model tiering as the quality mechanism |
| [research/](research/) | Notes | Research digests backing the designs (Opus 5 behavior, graph engineering, loop engineering) |

## Conventions

- **`workflows/<name>/`** for multi-skill systems: `README.md` (overview + quickstart), `DESIGN.md` (the approved spec), `install.sh`, and `skills/` (copy-ready `~/.claude/skills/` directories).
- **`skills/<name>/`** for standalone skills: `SKILL.md`, `README.md`, `install.sh`.
- **`research/`** for notes, named `YYYY-MM-DD-<topic>.md`.
- **Install:** everything installs by copying into `~/.claude/skills/` — no symlinks, no build step. Run the entry's `install.sh` or copy manually.
- **Runtime state is user-specific, never committed.** Entries that keep state in your working repo write it to a git-ignored directory. FORGE's `forge/` directory (STATE.md, PLAN.md, HANDOFF.md, the night-shift diary, parked questions) is one person's ledger for one task — ignore it (`echo 'forge/' >> .git/info/exclude`, or `.gitignore` if the whole team uses FORGE) and keep it out of pushes. Commits carry code and tests only.
- **Docs:** every skill's `SKILL.md` is the source of truth; READMEs summarize but never contradict them.
