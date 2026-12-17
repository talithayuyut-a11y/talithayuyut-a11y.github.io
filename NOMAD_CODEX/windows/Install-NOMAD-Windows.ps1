[CmdletBinding()]
param([switch]$SkipOptionalTools)

$ErrorActionPreference = "Stop"
$RepoUrl = "https://github.com/talithayuyut-a11y/talithayuyut-a11y.github.io.git"
$InstallRoot = Join-Path $HOME "source\NOMAD-MASTER-BLACK-LABEL"
$GlobalSkillsRoot = Join-Path $HOME ".agents\skills"

function Test-CommandAvailable([string]$Name) {
    return [bool](Get-Command $Name -ErrorAction SilentlyContinue)
}

function Install-WingetPackage([string]$Id, [string]$Label) {
    if (-not (Test-CommandAvailable "winget")) {
        Write-Warning "winget is not available. Install App Installer from Microsoft Store, reopen PowerShell, and rerun this script."
        return $false
    }
    $answer = Read-Host "Install $Label with winget? (Y/N)"
    if ($answer -notin @("Y", "y", "YES", "yes")) {
        Write-Host "Skipped: $Label"
        return $false
    }
    winget install --id $Id -e --accept-package-agreements --accept-source-agreements
    if ($LASTEXITCODE -ne 0) {
        Write-Warning "winget returned exit code $LASTEXITCODE for $Label."
        return $false
    }
    return $true
}

Write-Host ""
Write-Host "NOMAD MASTER BLACK LABEL — Windows Bootstrap" -ForegroundColor Cyan
Write-Host "This installs repository-local and user-level NOMAD Codex skills."
Write-Host "Optional software installs require a separate Y/N confirmation."
Write-Host ""

if (-not (Test-CommandAvailable "git")) {
    Write-Warning "Git is required to clone/update the workspace."
    if (Install-WingetPackage -Id "Git.Git" -Label "Git for Windows") {
        Write-Host "Git installation was requested. Close and reopen PowerShell, then rerun this script."
        exit 0
    }
    throw "Git is not available. Install Git for Windows, reopen PowerShell, and rerun."
}

$Parent = Split-Path $InstallRoot -Parent
if (-not (Test-Path $Parent)) {
    New-Item -ItemType Directory -Path $Parent -Force | Out-Null
}

if (Test-Path (Join-Path $InstallRoot ".git")) {
    Write-Host "Existing NOMAD workspace found. Updating with fast-forward only..."
    git -C $InstallRoot fetch origin
    if ($LASTEXITCODE -ne 0) { throw "Git fetch failed." }
    git -C $InstallRoot pull --ff-only origin main
    if ($LASTEXITCODE -ne 0) { throw "Fast-forward update failed. No forced reset was attempted." }
}
elseif (Test-Path $InstallRoot) {
    throw "Target folder exists but is not a Git repository: $InstallRoot. Move it or choose another location; nothing was overwritten."
}
else {
    git clone --branch main --single-branch $RepoUrl $InstallRoot
    if ($LASTEXITCODE -ne 0) { throw "Git clone failed." }
}

$SourceSkillsRoot = Join-Path $InstallRoot ".agents\skills"
if (-not (Test-Path $SourceSkillsRoot)) { throw "NOMAD skills folder is missing: $SourceSkillsRoot" }

New-Item -ItemType Directory -Path $GlobalSkillsRoot -Force | Out-Null
$Installed = 0
$Skipped = 0
Get-ChildItem -Path $SourceSkillsRoot -Directory | ForEach-Object {
    $Destination = Join-Path $GlobalSkillsRoot $_.Name
    if (Test-Path $Destination) {
        Write-Warning "Existing skill preserved (not overwritten): $Destination"
        $script:Skipped++
    }
    else {
        Copy-Item -Path $_.FullName -Destination $Destination -Recurse
        $script:Installed++
    }
}

Write-Host ""
Write-Host "NOMAD skill installation summary" -ForegroundColor Cyan
Write-Host "New user-level skills copied: $Installed"
Write-Host "Existing skill folders preserved: $Skipped"
Write-Host "Project workspace: $InstallRoot"
Write-Host "Global skills: $GlobalSkillsRoot"

$Verifier = Join-Path $InstallRoot "NOMAD_CODEX\tests\verify_pack.py"
if (Test-CommandAvailable "py") {
    py -3 $Verifier
    if ($LASTEXITCODE -ne 0) { throw "NOMAD skill metadata verification failed." }
}
elseif (Test-CommandAvailable "python") {
    python $Verifier
    if ($LASTEXITCODE -ne 0) { throw "NOMAD skill metadata verification failed." }
}
else {
    Write-Warning "Python launcher not found; metadata verifier was skipped."
    if (-not $SkipOptionalTools) {
        [void](Install-WingetPackage -Id "Python.Python.3.12" -Label "Python 3.12")
        Write-Host "If Python was installed, reopen PowerShell and rerun this script to execute verification."
    }
}

if (-not $SkipOptionalTools) {
    if (-not (Test-CommandAvailable "node")) {
        [void](Install-WingetPackage -Id "OpenJS.NodeJS.LTS" -Label "Node.js LTS (optional AI/web development toolchain)")
    }

    if (-not (Test-CommandAvailable "codex")) {
        $installCli = Read-Host "Install OpenAI Codex CLI using the official installer? (Y/N)"
        if ($installCli -in @("Y", "y", "YES", "yes")) {
            $installer = Join-Path $env:TEMP "codex-install.ps1"
            Invoke-WebRequest -UseBasicParsing -Uri "https://chatgpt.com/codex/install.ps1" -OutFile $installer
            & $installer
            if ($LASTEXITCODE -ne 0) { throw "Codex CLI installer returned exit code $LASTEXITCODE." }
            Remove-Item $installer -Force -ErrorAction SilentlyContinue
        }
    }
    else {
        Write-Host "Codex CLI already detected."
    }

    $installDesktop = Read-Host "Install the ChatGPT Windows desktop app (includes Codex workflows) from Microsoft Store? (Y/N)"
    if ($installDesktop -in @("Y", "y", "YES", "yes") -and (Test-CommandAvailable "winget")) {
        winget install --id 9PLM9XGG6VKS -s msstore --accept-package-agreements --accept-source-agreements
        if ($LASTEXITCODE -ne 0) { Write-Warning "Desktop app install returned exit code $LASTEXITCODE." }
    }
}

Write-Host ""
Write-Host "Bootstrap completed. Open this workspace in Codex:" -ForegroundColor Green
Write-Host $InstallRoot
Write-Host "Restart Codex after installing skills. Sign in when prompted."
Write-Host "Check repository state with: git -C $InstallRoot status"
