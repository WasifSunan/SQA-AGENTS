#!/usr/bin/env python3
"""Copy shared instruction blocks from templates/shared/ into the agents.

Each agent marks where a block goes:
    <!-- BEGIN SHARED: evidence-triage prefix=SEC -->
    ...generated, do not edit...
    <!-- END SHARED: evidence-triage -->
The text between the markers is replaced with templates/shared/<name>.md,
with {{PREFIX}} set from the marker's prefix= value.

Usage: scripts/sync-shared.py          rewrite agents in place
       scripts/sync-shared.py --check  exit 1 if any agent is out of date (CI)
"""
import pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SHARED = ROOT / "templates" / "shared"
BLOCK = re.compile(
    r"(<!-- BEGIN SHARED: (?P<name>[\w-]+)(?: prefix=(?P<prefix>[\w]+))? -->\n)"
    r"(?P<body>.*?)"
    r"(<!-- END SHARED: (?P=name) -->)",
    re.S,
)

def render(m):
    src = SHARED / f"{m['name']}.md"
    if not src.exists():
        sys.exit(f"error: {src.relative_to(ROOT)} not found (used by a SHARED marker)")
    text = src.read_text()
    if "{{PREFIX}}" in text and not m["prefix"]:
        sys.exit(f"error: block '{m['name']}' needs prefix= in its BEGIN marker")
    return m.group(1) + text.replace("{{PREFIX}}", m["prefix"] or "") + m.group(5)

def main():
    check = "--check" in sys.argv[1:]
    stale = []
    for f in sorted((ROOT / "agents").glob("*.md")):
        old = f.read_text()
        if old.count("<!-- BEGIN SHARED:") != len(BLOCK.findall(old)):
            sys.exit(f"error: {f.relative_to(ROOT)} has an unmatched SHARED marker")
        new = BLOCK.sub(render, old)
        if new != old:
            stale.append(f.relative_to(ROOT))
            if not check:
                f.write_text(new)
    if check and stale:
        print("Shared blocks are out of date in:")
        print("\n".join(f"  {p}" for p in stale))
        print("Edit templates/shared/, run scripts/sync-shared.py and commit the result.")
        sys.exit(1)
    print(("checked" if check else "synced") + f": {len(stale)} file(s) {'out of date' if check else 'updated'}")

if __name__ == "__main__":
    main()
