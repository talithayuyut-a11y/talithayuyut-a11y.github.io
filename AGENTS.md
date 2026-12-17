# NOMAD MASTER BLACK LABEL — Codex Instructions

This repository is the NOMAD production and development workspace.

## Operating rules
- Read NOMAD_CODEX/KNOWLEDGE_BASE.md, NOMAD_CODEX/PRODUCTION_PLAYBOOK.md, and NOMAD_CODEX/DEVICE_WEB_AND_ASSETS.md before making broad project decisions.
- Discover relevant project skills in .agents/skills/ and follow their SKILL.md instructions. Prefer the most specific skill; use the master orchestrator for cross-discipline tasks.
- Treat historical project specifications as context, not guaranteed current facts. Verify hardware, software versions, dimensions, assets, and deployment targets before relying on them.
- Preserve existing working applications and user data. Make focused, additive changes; inspect diffs before committing.
- Never expose, request, or commit passwords, API keys, tokens, private keys, or personal secrets. Use environment variables or local secret stores.
- Do not disable antivirus, firewall, Windows security, or other protective controls as a routine troubleshooting step.
- Do not run downloaded scripts or install dependencies without explaining the source, purpose, and impact. Prefer official sources and pinned versions where practical.
- Do not claim that software was installed, tested, deployed, or executed unless tool output proves it.
- For every deliverable, report changed files, validation performed, skipped checks, known limitations, and rollback steps.

## Quality gates
1. Inspect the project and its current state before editing.
2. Define acceptance criteria and the smallest safe implementation.
3. Implement with maintainable structure and comments where useful.
4. Run relevant tests, builds, linting, or static checks.
5. Review the diff for regressions, secrets, accidental deletions, and unrelated changes.
6. Summarize the result and exact next action required from the user.
