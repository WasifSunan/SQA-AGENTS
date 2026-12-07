#!/usr/bin/env bash
# Fails (exit 1) if any agent/skill is missing guardrails or the repo contains secrets/personal data.
set -u; cd "$(dirname "$0")/.."; fail=0
# Scan only files tracked/staged by git. demo/app is a deliberately vulnerable local demo with fake credentials.
FILES=$(git ls-files -co --exclude-standard | grep -v -E '^demo/app/|node_modules/|\.(png|jpg|pdf)$|^scripts/security-check.sh$')
err(){ printf "FAIL: %b\n" "$*"; fail=1; }
for f in agents/*.md skills/*/SKILL.md; do
  grep -q 'Security guardrails (mandatory' "$f" || err "$f has no Security guardrails section"
done
pat='(sk-[A-Za-z0-9_-]{20,}|sk-ant-[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{30,}|xox[abprs]-[A-Za-z0-9-]{10,}|[0-9a-f]{20,}msh[0-9a-f]{10,}|-----BEGIN [A-Z ]*PRIVATE KEY|eyJ[A-Za-z0-9_-]{15,}\.eyJ[A-Za-z0-9_-]{15,})'
hits=$(echo "$FILES" | xargs grep -nIE "$pat" || true); [ -n "$hits" ] && err "possible secret:\n$hits"
hits=$(echo "$FILES" | xargs grep -nIE "(password|passwd|pass|secret|token|api[_-]?key)[\"' ]*[:=] *[\"'][^\"' ]{6,}[\"']" | grep -viE 'process\.env|example|<|\$\{' || true)
[ -n "$hits" ] && err "hardcoded credential:\n$hits"
hits=$(echo "$FILES" | xargs grep -nIE '/Users/[a-z]+|/home/[a-z]+/' || true); [ -n "$hits" ] && err "personal path:\n$hits"
if [ -n "${BLOCKED_TERMS:-}" ]; then hits=$(echo "$FILES" | xargs grep -nIiE "$BLOCKED_TERMS" || true); [ -n "$hits" ] && err "internal host/client name:\n$hits"; fi
for j in team-settings/*.json templates/qa-config.json; do python3 -c "import json,sys;json.load(open(sys.argv[1]))" "$j" || err "invalid JSON $j"; done
python3 -c "import json;d=json.load(open('team-settings/settings.json'))['permissions'];assert len(d.get('deny',[]))>=10;assert not d.get('allow')" || err "team-settings must have a deny list and no allow list"
[ $fail = 0 ] && echo "PASS: all security checks" ; exit $fail
