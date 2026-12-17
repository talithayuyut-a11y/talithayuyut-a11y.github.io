# NOMAD Windows Unified Setup

## What it does
- Downloads the public NOMAD repository to %USERPROFILE%\NOMAD\NOMAD-MASTER-BLACK-LABEL if no local copy is present.
- Validates all 19 Codex skill files and required metadata.
- Runs the Python verifier if Python is installed.
- Detects common development/production tools and writes INSTALL_REPORT.json.
- Creates a Desktop shortcut to the workspace.

## Run
1. Download this repository or the INSTALL.ps1 file.
2. Open PowerShell in the folder containing INSTALL.ps1.
3. Run:
   powershell -NoProfile -ExecutionPolicy Bypass -File .\INSTALL.ps1
4. Review NOMAD_WINDOWS\INSTALL_REPORT.json.

The script asks separately before installing the ChatGPT desktop app (with Codex), Git, Node.js LTS, Python 3.14 and GitHub CLI through winget. Declining any prompt skips that package. It does not disable antivirus, change Windows security settings, modify drivers, or overwrite an unrecognized existing folder.

## Codex
Open the repository root in Codex. Skills are in .agents/skills/. If they are not discovered immediately, reopen the project. Invoke $nomad-master-orchestrator for cross-domain work.

The setup can offer to install the official ChatGPT desktop app, which includes Codex, from Microsoft Store using the product ID in OpenAI's Windows documentation.

## Repository project map
- Root index.html and manifest: NOMAD Cam PWA.
- dungeon-lava/: Dungeon Lava browser game source.
- .agents/skills/: 19 NOMAD Codex skills.
- NOMAD_CODEX/: knowledge base, playbook, templates and verifier.
- NOMAD_WINDOWS/: Windows bootstrap and setup records.

Other discussed projects (Detective World of Secrets, The Night Shift, DARK HUMANITY, NOMAD Sonic Scanner, projection mapping and creative production workflows) are listed as project references where available. Their full source files are not all present in this repository; import their actual project folders/repositories before treating them as runnable apps.

## Not bundled
No paid software, API keys, drivers, proprietary assets, Codex license or third-party installers are included. grandMA2, Resolume, Ableton Live, Blender, Godot, OBS, CapCut and FFmpeg must be installed/licensed separately as applicable. Never commit passwords or API keys.
