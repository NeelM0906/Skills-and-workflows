#!/usr/bin/env bash
# Install the plan-build-review skill into ~/.claude/skills/
set -euo pipefail

SRC="$(cd "$(dirname "$0")" && pwd)"
DEST="${HOME}/.claude/skills/plan-build-review"
mkdir -p "$DEST"
cp "$SRC/SKILL.md" "$DEST/SKILL.md"
echo "installed: plan-build-review → $DEST"
echo "Invoke with /plan-build-review in a Fable session."
