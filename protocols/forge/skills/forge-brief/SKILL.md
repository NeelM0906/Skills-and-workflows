---
name: forge-brief
description: FORGE phase 1 (feature lane) — the interview. Use when /forge routes here or the user types /forge-brief. Interviews the user one question at a time, each with a recommendation, and produces forge/BRIEF.md.
---

# /forge-brief — The Interview

Turn a vague idea into a brief a night crew can build from. You ask; the user decides. One question per message, and every question comes with your recommendation so the user can just say "yes".

## Before asking anything

Skim the repo (README, package manifest, top-level structure) so your questions and recommendations are grounded in what already exists. If `forge/STATE.md` doesn't exist, create `forge/` and initialize it (lane FEATURE, phase brief) per the format in the `forge` skill.

## The interview

Ask ONE question per message. Multiple-choice where possible. Lead each with your recommendation and a one-line reason. Cover, in roughly this order, skipping anything already answered:

1. **Problem** — what hurts today / what becomes possible? (Not the solution — the problem.)
2. **User & moment** — who uses this and at what moment?
3. **Success criteria** — how do we KNOW it works? Push for observable criteria ("a user can X and sees Y"), not vibes.
4. **Scope IN** — the 2–5 things v1 must do.
5. **Scope OUT** — explicitly excluded things someone might assume are in. This list prevents overnight scope creep more than anything else.
6. **Touchpoints** — which existing code/systems does this integrate with? (Verify these exist while interviewing — don't take file/module names on faith.)
7. **Constraints** — perf, security, style, deadlines, "must not touch X".
8. **Risks / unknowns** — what could sink this? Anything needing a spike first?

5–9 questions total. Stop when new answers stop changing the brief. Do NOT interrogate — if the user's first message already answered four of these, skip them.

## BRIEF.md

```markdown
# BRIEF — <task name>
- date: <ISO date>
- lane: FEATURE

## Problem
<2-4 sentences: the pain, who has it, why now>

## Success criteria
1. <observable criterion>
2. ...

## Scope
IN:  <bullet list>
OUT: <bullet list — explicit exclusions>

## Touchpoints
<existing modules/systems touched, with paths, verified to exist>

## Constraints
<bullets>

## Risks & open questions
<bullets — anything unresolved goes here, not silently dropped>
```

Show the drafted BRIEF.md to the user, get a "looks right", then write it, update STATE.md (phase: plan, next: /forge-plan), and tell the user the next command.

## Rules

- Recommendations, not open-ended essays — respect the user's time.
- If the request is actually multiple independent projects, say so and split before briefing.
- If the task turns out trivial mid-interview, say so and offer to just do it.
