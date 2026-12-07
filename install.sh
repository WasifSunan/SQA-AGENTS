#!/bin/sh
# Links every agent and skill in this repo into ~/.claude so Claude Code loads them in all projects.
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"

link() {
  src="$1"; target="$2"; name="$(basename "$src")"
  if [ -e "$target" ] && [ ! -L "$target" ]; then
    echo "skipped $name: a different file already exists at $target"
    return
  fi
  ln -sfn "$src" "$target"
  echo "linked  $name"
}

# Refresh the shared instruction blocks (templates/shared/) inside the agents before linking.
python3 "$ROOT/scripts/sync-shared.py"

mkdir -p "$HOME/.claude/agents" "$HOME/.claude/skills"
for f in "$ROOT"/agents/*.md; do
  link "$f" "$HOME/.claude/agents/$(basename "$f")"
done
for d in "$ROOT"/skills/*/; do
  d="${d%/}"
  link "$d" "$HOME/.claude/skills/$(basename "$d")"
done
# Apply the team security settings (deny/ask rules) to ~/.claude/settings.json.
# Merges only: existing settings are kept, a backup is made first.
S="$HOME/.claude/settings.json"
[ -f "$S" ] && cp -p "$S" "$S.bak.$(date +%Y%m%d%H%M%S)"
python3 - "$S" "$ROOT/team-settings/settings.json" <<'PY'
import json, os, sys
dst, src = sys.argv[1], sys.argv[2]
d = json.load(open(dst)) if os.path.exists(dst) else {}
s = json.load(open(src))["permissions"]
p = d.setdefault("permissions", {})
for k in ("deny", "ask"):
    p[k] = sorted(set(p.get(k, [])) | set(s.get(k, [])))
json.dump(d, open(dst, "w"), indent=2)
print("security settings applied: %d deny, %d ask rules" % (len(p["deny"]), len(p["ask"])))
PY
chmod 600 "$S"
echo "Done. Restart Claude Code to load the agents and skills."
