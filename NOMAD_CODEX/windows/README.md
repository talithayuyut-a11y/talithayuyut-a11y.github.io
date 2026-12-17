# NOMAD Windows Setup

## What this installs
- Clones or fast-forward updates the NOMAD repository into %USERPROFILE%\source\NOMAD-MASTER-BLACK-LABEL.
- Copies repository skills from .agents\skills\ into %USERPROFILE%\.agents\skills\ so they can be used across projects.
- Runs the included Python metadata verifier when Python is available.
- Optionally offers Git, Python 3.12, Node.js LTS, Codex CLI, and the ChatGPT Windows desktop app. Each optional software installation requires a separate confirmation.

Existing user-level skill folders are preserved and never overwritten. If the target workspace exists but is not a Git repository, the script stops rather than overwriting it.

## Run
Open PowerShell, navigate to this folder, and run:

~~~powershell
Set-ExecutionPolicy -Scope Process Bypass
.\Install-NOMAD-Windows.ps1
~~~

Administrator rights are not normally required. The process-scoped execution policy change applies only to the current PowerShell session.

## After setup
1. Open the workspace folder in Codex.
2. Restart Codex so it refreshes available skills.
3. Sign in to Codex if prompted.
4. Ask Codex: "List the available NOMAD skills and summarize which one you would use for a Blender animation pipeline."
5. Run the verifier again if Python was installed after the first pass:

~~~powershell
py -3 NOMAD_CODEX\tests\verify_pack.py
~~~

## Notes
- Repository-local skills live in .agents\skills\; user-level copies live in %USERPROFILE%\.agents\skills\.
- Skills are instruction packs, not model retraining, standalone applications, or paid API credits.
- Node.js is optional until a project requires JavaScript tooling.
- Blender, Godot, grandMA2, Resolume, FFmpeg, and other specialist applications are not installed by this bootstrap. Install only tools required by a specific project, using their official sources.
- The installer does not alter antivirus, firewall, Windows Defender, or existing project data.
