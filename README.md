# NOMAD CODEX UNIVERSAL ULTIMATE v2.1

Repository-local Codex skill suite and NOMAD production knowledge base. Everything is additive under `.agents/skills/` and `NOMAD_CODEX/`; existing live site files are not modified.

## Contents
- 19 specialist Codex skills in `.agents/skills/<skill>/SKILL.md`.
- Curated project references and production templates in `NOMAD_CODEX/`.
- Validation script at `NOMAD_CODEX/tests/verify_pack.py`.

## Use
Open this repository in Codex. Ask it to discover repository skills. Invoke `$nomad-master-orchestrator` for cross-domain tasks or a specialist skill by name. Reopen the project if new skills are not discovered.

## Safety
Skills are reusable instructions, not model retraining or software installers. Inspect tools and versions before use. Never claim execution or tests without evidence. Ask before destructive actions, publishing, purchases, or production changes. Only perform security testing on authorized systems. Do not commit credentials or private data.

## Verify
Run `python NOMAD_CODEX/tests/verify_pack.py` from repository root.
