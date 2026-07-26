#!/usr/bin/env bash
# Install the FORGE protocol skills into ~/.claude/skills/
set -euo pipefail

SRC="$(cd "$(dirname "$0")/skills" && pwd)"
DEST="${HOME}/.claude/skills"
mkdir -p "$DEST"

for dir in "$SRC"/*/; do
  name="$(basename "$dir")"
  rm -rf "${DEST:?}/${name}"
  cp -r "$dir" "$DEST/$name"
  echo "installed: $name"
done

echo "Done. Type /forge in any Claude Code session to start."
