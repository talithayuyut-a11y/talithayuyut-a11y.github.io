# NOMAD MASTER BLACK LABEL - Windows Bootstrap
[CmdletBinding()]
param([string]$InstallPath = (Join-Path $env:USERPROFILE 'NOMAD\NOMAD-MASTER-BLACK-LABEL'))
$ErrorActionPreference = 'Stop'
function Install-OptionalPackage {
  param([string]$Id,[string]$Name,[switch]$MicrosoftStore)
  if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {
    Write-Warning "winget not found; skipped optional install: $Name"
    return
  }
  $Answer = Read-Host "Install $Name now via winget? (y/N)"
  if ($Answer -notmatch '^(y|yes)$Repo = 'https://github.com/talithayuyut-a11y/talithayuyut-a11y.github.io'
$Zip = "$Repo/archive/refs/heads/main.zip"
$SourceRoot = Split-Path -Parent $PSScriptRoot
Write-Host 'Optional foundation tools. Each install requires a separate yes/no confirmation.'
Install-OptionalPackage -Id '9PLM9XGG6VKS' -Name 'ChatGPT desktop app (includes Codex)' -MicrosoftStore
Install-OptionalPackage -Id 'Git.Git' -Name 'Git for Windows'
Install-OptionalPackage -Id 'OpenJS.NodeJS.LTS' -Name 'Node.js LTS'
Install-OptionalPackage -Id 'Python.Python.3.14' -Name 'Python 3.14'
Install-OptionalPackage -Id 'GitHub.cli' -Name 'GitHub CLI'
if ((Test-Path (Join-Path $SourceRoot '.agents\skills')) -and (Test-Path (Join-Path $SourceRoot 'NOMAD_CODEX'))) {
  $RepoRoot = $SourceRoot
} elseif (Test-Path $InstallPath) {
  if (-not ((Test-Path (Join-Path $InstallPath '.agents\skills')) -and (Test-Path (Join-Path $InstallPath 'NOMAD_CODEX')))) { throw 'Target exists and is not a NOMAD workspace. No files were overwritten.' }
  $RepoRoot = $InstallPath
} else {
  $TempZip = Join-Path $env:TEMP ('nomad-' + [guid]::NewGuid().ToString('N') + '.zip')
  $TempDir = Join-Path $env:TEMP ('nomad-' + [guid]::NewGuid().ToString('N'))
  try {
    New-Item -ItemType Directory -Force -Path (Split-Path -Parent $InstallPath) | Out-Null
    Invoke-WebRequest -Uri $Zip -OutFile $TempZip
    Expand-Archive -LiteralPath $TempZip -DestinationPath $TempDir
    $Extracted = Get-ChildItem -LiteralPath $TempDir -Directory | Select-Object -First 1
    if (-not $Extracted -or -not (Test-Path (Join-Path $Extracted.FullName '.agents\skills'))) { throw 'Repository archive did not pass validation.' }
    Move-Item -LiteralPath $Extracted.FullName -Destination $InstallPath
    $RepoRoot = $InstallPath
  } finally {
    Remove-Item -LiteralPath $TempZip -Force -ErrorAction SilentlyContinue
    Remove-Item -LiteralPath $TempDir -Recurse -Force -ErrorAction SilentlyContinue
  }
}
$SkillFiles = @(Get-ChildItem -LiteralPath (Join-Path $RepoRoot '.agents\skills') -Filter 'SKILL.md' -Recurse -File)
if ($SkillFiles.Count -ne 19) { throw "Expected 19 skills; found $($SkillFiles.Count)." }
foreach ($File in $SkillFiles) {
  $Text = Get-Content -LiteralPath $File.FullName -Raw
  if ($Text -notmatch '(?m)^name:\s*[a-z0-9-]+\s*$' -or $Text -notmatch '(?m)^description:\s*.+$') { throw "Invalid skill metadata: $($File.FullName)" }
}
$Python = Get-Command python -ErrorAction SilentlyContinue
$PythonCheck = 'SKIPPED - Python not found'
if ($Python) {
  & $Python.Source (Join-Path $RepoRoot 'NOMAD_CODEX\tests\verify_pack.py')
  if ($LASTEXITCODE -ne 0) { throw 'Python verification failed.' }
  $PythonCheck = 'PASS'
}
$ToolNames = @('git','python','node','npm','codex','ffmpeg','blender','godot','obs64')
$Inventory = foreach ($Name in $ToolNames) {
  $Cmd = Get-Command $Name -ErrorAction SilentlyContinue
  [pscustomobject]@{ Tool=$Name; Available=[bool]$Cmd; Path=if($Cmd){$Cmd.Source}else{''} }
}
$ReportDir = Join-Path $RepoRoot 'NOMAD_WINDOWS'
New-Item -ItemType Directory -Force -Path $ReportDir | Out-Null
[pscustomobject]@{ checked_at=(Get-Date).ToString('o'); install_path=$RepoRoot; skills=$SkillFiles.Count; python_verification=$PythonCheck; tools=$Inventory } |
  ConvertTo-Json -Depth 5 | Set-Content -LiteralPath (Join-Path $ReportDir 'INSTALL_REPORT.json') -Encoding UTF8
$Desktop = [Environment]::GetFolderPath('Desktop')
try {
  $Shell = New-Object -ComObject WScript.Shell
  $Link = $Shell.CreateShortcut((Join-Path $Desktop 'NOMAD MASTER BLACK LABEL.lnk'))
  $Link.TargetPath = "$env:WINDIR\explorer.exe"
  $Link.Arguments = '"' + $RepoRoot + '"'
  $Link.WorkingDirectory = $RepoRoot
  $Link.Save()
} catch { Write-Warning 'Desktop shortcut could not be created.' }
Write-Host "NOMAD SETUP CHECK: PASS | Skills: $($SkillFiles.Count)/19 | Python: $PythonCheck" -ForegroundColor Green
Write-Host "Workspace: $RepoRoot"
Write-Host 'No third-party applications or drivers were silently installed.'
) { Write-Host "Skipped: $Name"; return }
  if ($MicrosoftStore) {
    winget install --id $Id -s msstore --accept-package-agreements --accept-source-agreements
  } else {
    winget install --id $Id -e --accept-package-agreements --accept-source-agreements
  }
  if ($LASTEXITCODE -ne 0) { throw "winget installation failed for $Name (exit $LASTEXITCODE)." }
}
$Repo = 'https://github.com/talithayuyut-a11y/talithayuyut-a11y.github.io'
$Zip = "$Repo/archive/refs/heads/main.zip"
$SourceRoot = Split-Path -Parent $PSScriptRoot
if ((Test-Path (Join-Path $SourceRoot '.agents\skills')) -and (Test-Path (Join-Path $SourceRoot 'NOMAD_CODEX'))) {
  $RepoRoot = $SourceRoot
} elseif (Test-Path $InstallPath) {
  if (-not ((Test-Path (Join-Path $InstallPath '.agents\skills')) -and (Test-Path (Join-Path $InstallPath 'NOMAD_CODEX')))) { throw 'Target exists and is not a NOMAD workspace. No files were overwritten.' }
  $RepoRoot = $InstallPath
} else {
  $TempZip = Join-Path $env:TEMP ('nomad-' + [guid]::NewGuid().ToString('N') + '.zip')
  $TempDir = Join-Path $env:TEMP ('nomad-' + [guid]::NewGuid().ToString('N'))
  try {
    New-Item -ItemType Directory -Force -Path (Split-Path -Parent $InstallPath) | Out-Null
    Invoke-WebRequest -Uri $Zip -OutFile $TempZip
    Expand-Archive -LiteralPath $TempZip -DestinationPath $TempDir
    $Extracted = Get-ChildItem -LiteralPath $TempDir -Directory | Select-Object -First 1
    if (-not $Extracted -or -not (Test-Path (Join-Path $Extracted.FullName '.agents\skills'))) { throw 'Repository archive did not pass validation.' }
    Move-Item -LiteralPath $Extracted.FullName -Destination $InstallPath
    $RepoRoot = $InstallPath
  } finally {
    Remove-Item -LiteralPath $TempZip -Force -ErrorAction SilentlyContinue
    Remove-Item -LiteralPath $TempDir -Recurse -Force -ErrorAction SilentlyContinue
  }
}
$SkillFiles = @(Get-ChildItem -LiteralPath (Join-Path $RepoRoot '.agents\skills') -Filter 'SKILL.md' -Recurse -File)
if ($SkillFiles.Count -ne 19) { throw "Expected 19 skills; found $($SkillFiles.Count)." }
foreach ($File in $SkillFiles) {
  $Text = Get-Content -LiteralPath $File.FullName -Raw
  if ($Text -notmatch '(?m)^name:\s*[a-z0-9-]+\s*$' -or $Text -notmatch '(?m)^description:\s*.+$') { throw "Invalid skill metadata: $($File.FullName)" }
}
$Python = Get-Command python -ErrorAction SilentlyContinue
$PythonCheck = 'SKIPPED - Python not found'
if ($Python) {
  & $Python.Source (Join-Path $RepoRoot 'NOMAD_CODEX\tests\verify_pack.py')
  if ($LASTEXITCODE -ne 0) { throw 'Python verification failed.' }
  $PythonCheck = 'PASS'
}
$ToolNames = @('git','python','node','npm','codex','ffmpeg','blender','godot','obs64')
$Inventory = foreach ($Name in $ToolNames) {
  $Cmd = Get-Command $Name -ErrorAction SilentlyContinue
  [pscustomobject]@{ Tool=$Name; Available=[bool]$Cmd; Path=if($Cmd){$Cmd.Source}else{''} }
}
$ReportDir = Join-Path $RepoRoot 'NOMAD_WINDOWS'
New-Item -ItemType Directory -Force -Path $ReportDir | Out-Null
[pscustomobject]@{ checked_at=(Get-Date).ToString('o'); install_path=$RepoRoot; skills=$SkillFiles.Count; python_verification=$PythonCheck; tools=$Inventory } |
  ConvertTo-Json -Depth 5 | Set-Content -LiteralPath (Join-Path $ReportDir 'INSTALL_REPORT.json') -Encoding UTF8
$Desktop = [Environment]::GetFolderPath('Desktop')
try {
  $Shell = New-Object -ComObject WScript.Shell
  $Link = $Shell.CreateShortcut((Join-Path $Desktop 'NOMAD MASTER BLACK LABEL.lnk'))
  $Link.TargetPath = "$env:WINDIR\explorer.exe"
  $Link.Arguments = '"' + $RepoRoot + '"'
  $Link.WorkingDirectory = $RepoRoot
  $Link.Save()
} catch { Write-Warning 'Desktop shortcut could not be created.' }
Write-Host "NOMAD SETUP CHECK: PASS | Skills: $($SkillFiles.Count)/19 | Python: $PythonCheck" -ForegroundColor Green
Write-Host "Workspace: $RepoRoot"
Write-Host 'No third-party applications or drivers were silently installed.'
