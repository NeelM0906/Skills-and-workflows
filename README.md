# Skills & Workflows Bank

A bank of agentic workflows, protocols, skills, and tooling advancements for Claude Code. Each entry is self-contained: its own README, design doc, install script, and the skill/workflow files themselves.

## Index

| Entry | Type | What it is |
|---|---|---|
| [protocols/forge](protocols/forge/) | Protocol (8 skills + 2 workflow graphs) | The FORGE coding protocol: routes every coding task (feature, bug, rework, audit) through a phased pipeline with an overnight loop engine and an adversarial fresh-eyes inspector |
| [skills/plan-build-review](skills/plan-build-review/) | Skill (with embedded workflow templates) | The Fable-Opus loop: Fable plans and reviews, Opus subagents implement, then an Opus ultracode red-team adversarially tests — model tiering as the quality mechanism |
| [research/](research/) | Notes | Research digests backing the designs (Opus 5 behavior, graph engineering, loop engineering) |

## Conventions

- **Layout:** `protocols/<name>/` for multi-skill systems, each with `README.md` (overview + quickstart), `DESIGN.md` (the approved spec), `install.sh`, and `skills/` (copy-ready `~/.claude/skills/` directories). Standalone single skills live in `skills/<name>/` with `SKILL.md`, `README.md`, and `install.sh`; research notes in `research/` named `YYYY-MM-DD-<topic>.md`.
- **Install:** every entry installs by copying into `~/.claude/skills/` — no symlinks, no build step. Run the entry's `install.sh` or copy manually.
- **Docs:** every skill's `SKILL.md` is the source of truth; READMEs summarize but never contradict them.
