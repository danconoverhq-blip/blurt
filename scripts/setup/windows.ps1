<#
.SYNOPSIS
  Install Blurt on Windows, or set this checkout up for development.

.DESCRIPTION
  One script, several steps. Each step prints what it does and stops on the
  first error. Written for both people and AI coding agents (see AGENTS.md):
  nothing here asks questions on the console, so the agent asks the person in
  chat and then runs the matching step.

    check             Report which build prerequisites are present (changes nothing).
    install-prereqs   Install missing prerequisites with winget. Pass -Items to
                      choose (default: everything `check` reports missing).
                      CMake, the Vulkan SDK and the Visual Studio C++ Build Tools
                      install machine-wide and show a Windows admin (UAC) prompt.
    download          Download the latest prebuilt installer from this repository's
                      GitHub releases (needs the GitHub CLI, signed in).
    build             Build the installer from source (needs the prerequisites).
    install           Run the newest installer found (downloaded or built),
                      silently, for the current user (no admin), then start Blurt.
    dev               Install JS dependencies and run Blurt in development mode.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\setup\windows.ps1 check
  powershell -ExecutionPolicy Bypass -File scripts\setup\windows.ps1 download
  powershell -ExecutionPolicy Bypass -File scripts\setup\windows.ps1 install
#>
param(
  [Parameter(Position = 0)]
  [ValidateSet('check', 'install-prereqs', 'download', 'build', 'install', 'dev')]
  [string]$Step = 'check',

  # For install-prereqs: any of git, gh, rust, bun, cmake, vulkan, vsbuildtools.
  [string[]]$Items,

  # owner/name of the GitHub repository to download releases from. Defaults to
  # this checkout's `origin` remote.
  [string]$Repo
)

$ErrorActionPreference = 'Stop'
$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$Downloads = Join-Path $RepoRoot 'installers'

function Write-Step([string]$msg) { Write-Host "==> $msg" -ForegroundColor Cyan }
function Write-Ok([string]$msg) { Write-Host "  [ok]      $msg" -ForegroundColor Green }
function Write-Missing([string]$msg) { Write-Host "  [missing] $msg" -ForegroundColor Yellow }

# A terminal opened before an install doesn't see the new PATH; re-read it.
function Update-SessionPath {
  $machine = [Environment]::GetEnvironmentVariable('Path', 'Machine')
  $user = [Environment]::GetEnvironmentVariable('Path', 'User')
  $extra = @("$env:USERPROFILE\.cargo\bin", "$env:USERPROFILE\.bun\bin", "$env:ProgramFiles\CMake\bin", "$env:ProgramFiles\GitHub CLI")
  $env:Path = (@($machine, $user) + $extra) -join ';'
  $vk = [Environment]::GetEnvironmentVariable('VULKAN_SDK', 'Machine')
  if (-not $vk) { $vk = [Environment]::GetEnvironmentVariable('VULKAN_SDK', 'User') }
  if (-not $vk -and (Test-Path 'C:\VulkanSDK')) {
    $latest = Get-ChildItem 'C:\VulkanSDK' -Directory | Sort-Object Name | Select-Object -Last 1
    if ($latest) { $vk = $latest.FullName }
  }
  if ($vk) { $env:VULKAN_SDK = $vk }
}

function Test-Cmd([string]$name) { [bool](Get-Command $name -ErrorAction SilentlyContinue) }

function Get-VsWithCpp {
  $vswhere = "${env:ProgramFiles(x86)}\Microsoft Visual Studio\Installer\vswhere.exe"
  if (-not (Test-Path $vswhere)) { return $null }
  & $vswhere -latest -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath
}

function Get-PrereqStatus {
  Update-SessionPath
  [ordered]@{
    git          = Test-Cmd git
    gh           = Test-Cmd gh
    rust         = (Test-Cmd cargo) -and (Test-Cmd rustup)
    bun          = Test-Cmd bun
    cmake        = Test-Cmd cmake
    vulkan       = [bool]($env:VULKAN_SDK -and (Test-Path (Join-Path $env:VULKAN_SDK 'Bin\glslc.exe')))
    vsbuildtools = [bool](Get-VsWithCpp)
  }
}

$Describe = [ordered]@{
  git          = 'Git (user install is fine)                          ~300 MB'
  gh           = 'GitHub CLI, to download from this private repo; admin prompt  ~40 MB'
  rust         = 'Rust toolchain via rustup (per user, no admin)      ~1.5 GB'
  bun          = 'Bun JavaScript runtime (per user, no admin)         ~100 MB'
  cmake        = 'CMake (machine-wide, admin prompt)                  ~100 MB'
  vulkan       = 'Vulkan SDK for GPU speed-up (machine-wide, admin)   ~600 MB'
  vsbuildtools = 'Visual Studio 2022 Build Tools, C++ (admin prompt)  ~6 GB'
}

$WingetIds = @{
  git          = @('Git.Git')
  gh           = @('GitHub.cli')
  rust         = @('Rustlang.Rustup')
  bun          = @('Oven-sh.Bun')
  cmake        = @('Kitware.CMake')
  vulkan       = @('KhronosGroup.VulkanSDK')
  vsbuildtools = @('Microsoft.VisualStudio.2022.BuildTools', '--override', '--wait --passive --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended')
}

# Claude's desktop app (and other MSIX-packaged apps) redirect AppData writes
# made by anything they start into a private cache. An installer or app
# started from there would land somewhere the person never sees. WMI starts
# the process outside that container, like double-clicking it would.
function Start-Outside([string]$commandLine) {
  $r = Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{ CommandLine = $commandLine }
  if ($r.ReturnValue -ne 0) { throw "Could not start: $commandLine (WMI error $($r.ReturnValue))" }
  return $r.ProcessId
}

function Wait-ProcessId([int]$id, [int]$timeoutSec = 900) {
  $deadline = (Get-Date).AddSeconds($timeoutSec)
  while ((Get-Process -Id $id -ErrorAction SilentlyContinue) -and (Get-Date) -lt $deadline) { Start-Sleep -Seconds 1 }
}

function Get-RepoSlug {
  if ($Repo) { return $Repo }
  $url = (& git -C $RepoRoot remote get-url origin 2>$null)
  if ($url -match 'github\.com[:/](.+?)(\.git)?$') { return $Matches[1] }
  throw 'Could not tell which GitHub repository to use; pass -Repo owner/name.'
}

function Invoke-Native([string]$exe, [string[]]$argList) {
  & $exe @argList
  if ($LASTEXITCODE -ne 0) { throw "$exe $($argList -join ' ') failed (exit $LASTEXITCODE)" }
}

switch ($Step) {
  'check' {
    Write-Step 'Checking build prerequisites'
    $status = Get-PrereqStatus
    foreach ($k in $status.Keys) {
      if ($status[$k]) { Write-Ok $Describe[$k] } else { Write-Missing $Describe[$k] }
    }
    $missing = @($status.Keys | Where-Object { -not $status[$_] })
    Write-Host ''
    Write-Host "MISSING=$($missing -join ',')"
    $installer = Get-ChildItem $Downloads -Filter '*-setup.exe' -ErrorAction SilentlyContinue
    if ($installer) { Write-Host "DOWNLOADED_INSTALLER=$($installer[0].FullName)" }
  }

  'install-prereqs' {
    if (-not (Test-Cmd winget)) { throw 'winget (App Installer) is missing. Install "App Installer" from the Microsoft Store, then retry.' }
    $status = Get-PrereqStatus
    if (-not $Items) { $Items = @($status.Keys | Where-Object { -not $status[$_] }) }
    if (-not $Items) { Write-Ok 'Nothing to install.'; break }
    foreach ($item in $Items) {
      if (-not $WingetIds.ContainsKey($item)) { throw "Unknown item '$item'. Use: $($WingetIds.Keys -join ', ')" }
      if ($status[$item]) { Write-Ok "$item already installed"; continue }
      Write-Step "Installing $($Describe[$item])"
      $ids = $WingetIds[$item]
      $wingetArgs = @('install', '--id', $ids[0], '-e', '--source', 'winget', '--accept-package-agreements', '--accept-source-agreements')
      if ($ids.Count -gt 1) { $wingetArgs += $ids[1..($ids.Count - 1)] }
      & winget @wingetArgs
      # winget exits non-zero for "already installed"; the check below is what counts.
      Update-SessionPath
      if ($item -eq 'rust') {
        if (Test-Cmd rustup) { Invoke-Native rustup @('default', 'stable') }
      }
    }
    Write-Step 'Re-checking'
    $after = Get-PrereqStatus
    $still = @($Items | Where-Object { -not $after[$_] })
    if ($still) {
      Write-Missing "Still missing: $($still -join ', '). If an install just finished, open a new terminal and run `check` again."
      exit 1
    }
    Write-Ok 'All requested prerequisites are installed.'
  }

  'download' {
    Update-SessionPath
    if (-not (Test-Cmd gh)) { throw 'The GitHub CLI (gh) is needed to download from this private repository. Install it with: winget install --id GitHub.cli -e   then sign in with: gh auth login' }
    & gh auth status *> $null
    if ($LASTEXITCODE -ne 0) { throw 'The GitHub CLI is not signed in. The person must run `gh auth login` themselves.' }
    $slug = Get-RepoSlug
    New-Item -ItemType Directory -Force $Downloads | Out-Null
    Get-ChildItem $Downloads -Filter '*-setup.exe' -ErrorAction SilentlyContinue | Remove-Item
    Write-Step "Downloading the latest Windows installer from $slug"
    Invoke-Native gh @('release', 'download', '--repo', $slug, '--pattern', '*-setup.exe', '--dir', $Downloads, '--clobber')
    Get-ChildItem $Downloads -Filter '*-setup.exe' | ForEach-Object { Write-Ok "Downloaded $($_.FullName)" }
  }

  'build' {
    $status = Get-PrereqStatus
    $missing = @('rust', 'bun', 'cmake', 'vulkan', 'vsbuildtools' | Where-Object { -not $status[$_] })
    if ($missing) { throw "Missing prerequisites: $($missing -join ', '). Run the install-prereqs step first." }
    Set-Location $RepoRoot
    # Keep the native build's scratch junction out of MSIX AppData redirection
    # (see Start-Outside). Only affects this process and its children.
    $env:LOCALAPPDATA = Join-Path $env:USERPROFILE '.blurt-build'
    New-Item -ItemType Directory -Force $env:LOCALAPPDATA | Out-Null

    # Ship the VC++ runtime beside blurt.exe so it runs on PCs without the redist.
    $vs = Get-VsWithCpp
    $verFile = Join-Path $vs 'VC\Auxiliary\Build\Microsoft.VCRedistVersion.default.txt'
    if (Test-Path $verFile) {
      $archDir = Join-Path $vs ("VC\Redist\MSVC\{0}\x64" -f (Get-Content $verFile).Trim())
      $crt = Get-ChildItem $archDir -Directory -Filter 'Microsoft.VC*.CRT' -ErrorAction SilentlyContinue | Sort-Object Name | Select-Object -Last 1
      $omp = Get-ChildItem $archDir -Directory -Filter 'Microsoft.VC*.OpenMP' -ErrorAction SilentlyContinue | Sort-Object Name | Select-Object -Last 1
      if ($crt -and $omp) { $env:BLURT_VC_REDIST_DIRS = "$($crt.FullName);$($omp.FullName)" }
    }
    if (-not $env:BLURT_VC_REDIST_DIRS) { Write-Host '  (VC++ redist folder not found; the installer will rely on the system runtime)' }

    Write-Step 'Installing JavaScript dependencies'
    Invoke-Native bun @('install', '--frozen-lockfile')
    Write-Step 'Building Blurt and its installer (first build: 15-40 minutes)'
    Invoke-Native bun @('run', 'tauri', 'build', '--bundles', 'nsis')
    $out = Get-ChildItem (Join-Path $RepoRoot 'src-tauri\target\release\bundle\nsis') -Filter '*-setup.exe' | Sort-Object LastWriteTime | Select-Object -Last 1
    Write-Ok "Installer: $($out.FullName)"
  }

  'install' {
    $candidates = @()
    $candidates += Get-ChildItem $Downloads -Filter '*-setup.exe' -ErrorAction SilentlyContinue
    $candidates += Get-ChildItem (Join-Path $RepoRoot 'src-tauri\target\release\bundle\nsis') -Filter '*-setup.exe' -ErrorAction SilentlyContinue
    $installer = $candidates | Sort-Object LastWriteTime | Select-Object -Last 1
    if (-not $installer) { throw 'No installer found. Run the download or build step first.' }
    Write-Step "Installing Blurt for this user from $($installer.Name) (no admin needed)"
    $proc = Start-Outside "`"$($installer.FullName)`" /S"
    Wait-ProcessId $proc
    $exe = Join-Path $env:LOCALAPPDATA 'Blurt\blurt.exe'
    $real = Join-Path ([Environment]::GetFolderPath('UserProfile')) 'AppData\Local\Blurt\blurt.exe'
    if (-not (Test-Path $exe) -and (Test-Path $real)) { $exe = $real }
    if (-not (Test-Path $exe)) { throw "The installer finished but $exe is missing." }
    Write-Ok "Installed to $(Split-Path $exe)"
    Write-Step 'Starting Blurt'
    Start-Outside "`"$exe`"" | Out-Null
    Write-Ok 'Blurt is starting. Its window walks you through the first-run setup.'
  }

  'dev' {
    $status = Get-PrereqStatus
    $missing = @('rust', 'bun', 'cmake', 'vulkan', 'vsbuildtools' | Where-Object { -not $status[$_] })
    if ($missing) { throw "Missing prerequisites: $($missing -join ', '). Run the install-prereqs step first." }
    Set-Location $RepoRoot
    $env:LOCALAPPDATA = Join-Path $env:USERPROFILE '.blurt-build'
    New-Item -ItemType Directory -Force $env:LOCALAPPDATA | Out-Null
    Invoke-Native bun @('install')
    Write-Step 'Starting Blurt in development mode (first build: 10-30 minutes)'
    & bun run tauri dev
  }
}
