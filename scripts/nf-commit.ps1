# nf-commit.ps1 - concurrency-safe commit helper for NF repos (Windows mirror).
#
# Commits ONLY the paths you name, even when another agent session has staged
# other files. Countermeasure to the incident recorded in
# docs/technical/improvement-log.md (2026-09-13 and 2026-09-15).
#
# Usage:
#   pwsh -File scripts/nf-commit.ps1 -Message "fix: ..." -Paths "a.ts","b.md"
#   pwsh -File scripts/nf-commit.ps1 -Message "docs: ..." -Paths "docs/x.md" -DryRun
#
# Mirrors scripts/nf-commit.sh. The .sh version is the primary (Linux/macOS);
# this one exists so Windows sessions follow the same rule.
#
# Never use this to bypass hooks: it always runs the normal pre-commit hook.

[CmdletBinding()]
param(
  [Parameter(Mandatory = $true)][string]$Message,
  [Parameter(Mandatory = $true)][string[]]$Paths,
  [switch]$DryRun
)

$ErrorActionPreference = 'Stop'

if ([string]::IsNullOrWhiteSpace($Message)) {
  Write-Error 'error: -Message is required.'
  exit 2
}
if (-not $Paths -or $Paths.Count -eq 0) {
  Write-Error 'error: at least one path is required. Never commit everything in a shared repo.'
  exit 2
}

try {
  $null = & git rev-parse --git-dir 2>$null
} catch {
  Write-Error 'error: not inside a git repository.'
  exit 2
}

foreach ($p in $Paths) {
  if (-not (Test-Path -LiteralPath $p)) {
    & git ls-files --error-unmatch -- $p *> $null
    if ($LASTEXITCODE -ne 0) {
      Write-Error ("error: path not found and not tracked: {0}" -f $p)
      exit 2
    }
  }
}

$gitDir = (& git rev-parse --git-dir).Trim()
$lock = Join-Path $gitDir 'nf-agent.lock'
$ttl = 1200
if ($env:NF_LOCK_TTL) { $ttl = [int]$env:NF_LOCK_TTL }
$lockHeld = $false

function Release-NfLock {
  if ($script:lockHeld) {
    Remove-Item -LiteralPath $lock -Recurse -Force -ErrorAction SilentlyContinue
  }
}

function Acquire-NfLock {
  try {
    $null = New-Item -ItemType Directory -Path $lock -ErrorAction Stop
    Set-Content -LiteralPath (Join-Path $lock 'time') -Value ([DateTimeOffset]::UtcNow.ToUnixTimeSeconds())
    $script:lockHeld = $true
    return
  } catch {
    $t = 0
    $timeFile = Join-Path $lock 'time'
    if (Test-Path -LiteralPath $timeFile) { $t = [int](Get-Content -LiteralPath $timeFile) }
    $now = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
    $age = $now - $t
    if ($age -gt $ttl) {
      Write-Warning ("stealing stale nf-agent lock (age {0}s > {1}s)." -f $age, $ttl)
      Remove-Item -LiteralPath $lock -Recurse -Force -ErrorAction SilentlyContinue
      Acquire-NfLock
      return
    }
    Write-Error ("error: another NF agent commit holds the lock: {0} (age {1}s)." -f $lock, $age)
    exit 1
  }
}

Acquire-NfLock
try {
  if ($DryRun) {
    Write-Host ("dry-run: git commit -m <message> -- {0}" -f ($Paths -join ' '))
    exit 0
  }
  & git add -A -- @Paths
  & git commit -m $Message -- @Paths
  exit $LASTEXITCODE
} finally {
  Release-NfLock
}
