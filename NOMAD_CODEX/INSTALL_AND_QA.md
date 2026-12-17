# Install and QA

## Codex App
Repository-local skills are stored under `.agents/skills/<skill-name>/SKILL.md`. Open this repository in Codex and ask it to discover skills. Reopen the project if needed. These files provide reusable instructions; they do not retrain the model or install third-party software.

## Verify
- Confirm all expected skill folders exist.
- Check frontmatter fields `name` and `description`.
- Confirm Codex discovers the skills.
- Invoke each skill with a small representative task.
- Run project tests/builds and inspect outputs.
- Report discovered skills, tests executed, skipped checks and failures.

## Safety
Do not store secrets in the repository. Do not commit API keys, tokens, passwords, private data or copyrighted assets without rights. Use PR review for production changes. Never execute untrusted install scripts blindly.
