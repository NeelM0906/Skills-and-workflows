---
name: forge-explain
description: FORGE optional phase — the owner's manual. Use when the user types /forge-explain or asks "explain what was built" after a FORGE run. Produces forge/GUIDE.md - a like-you're-10 explanation plus an ASCII architecture diagram of what was built and how to run it.
---

# /forge-explain — The Owner's Manual

Explain what got built to the person who owns it — like they're 10, without being condescending. This can run at two moments: **before the build** (draw the plan as a picture before it costs a night) or **after** (document what exists).

## Inputs

Read `forge/BRIEF.md`, `forge/PLAN.md`, `forge/progress.md` (if a build happened), and skim the actual code that landed. Explain what IS, not what was planned — where they differ, say so.

## GUIDE.md

```markdown
# GUIDE — <project/feature name>
- date: <ISO date>

## What this is (one paragraph, zero jargon)
<Explain the thing the way you'd explain it to a smart friend in a different
field. What it does for whom, in plain words.>

## The picture
<ASCII diagram: the pieces as boxes, the data that flows as labeled arrows.
Boxes = things that run or store. Arrows = what actually moves between them.
Keep it under ~25 lines; a diagram nobody can hold in their head is decoration.>

## How to run it
<exact commands: start, test, deploy — copy-pasteable>

## Where things live
<table: path → what it is, only the paths an owner will actually touch>

## What to know before changing it
<3-6 bullets: the load-bearing decisions, the constraint that isn't obvious
from the code, the test that guards the scariest part>

## What's NOT here
<from scope OUT + anything parked in QUESTIONS.md — so nobody assumes it exists>
```

Write the file, show the diagram inline in your reply, and update STATE.md's notes line.

## Diagram rules

- Arrows carry labels naming the DATA that flows, not just "calls".
- If two boxes have no data flowing between them, no arrow — independence is information.
- One diagram. If the system genuinely needs two (runtime view + data view), the second goes in the file only.
