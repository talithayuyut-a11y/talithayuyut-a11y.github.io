from pathlib import Path
import re, sys

root = Path(__file__).resolve().parents[2]
skills = sorted((root / ".agents" / "skills").glob("*/SKILL.md"))
errors = []

for path in skills:
    text = path.read_text(encoding="utf-8")
    if not re.search(r"(?m)^name:\s*[a-z0-9-]+\s*$", text):
        errors.append(f"invalid name: {path}")
    if not re.search(r"(?m)^description:\s*.+$", text):
        errors.append(f"missing description: {path}")

print(f"Skills found: {len(skills)}")
if errors:
    print("\n".join(errors))
    sys.exit(1)

if len(skills) != 19:
    print("Expected 19 skills.")
    sys.exit(1)

print("SKILL METADATA CHECK: PASS")
