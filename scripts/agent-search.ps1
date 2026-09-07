# Nebula Forge Web - Agent Search Script
# Usage: .\scripts\agent-search.ps1 -Pattern "search term" [-Path "app\"]
param(
  [Parameter(Mandatory=$true)]
  [string]$Pattern,
  [string]$Path = "."
)

$exclude = @("node_modules", ".next", ".qodo", ".idea", "test-results", "pnpm-lock.yaml")

$excludeArgs = $exclude | ForEach-Object { "--glob"; "!$($_)" }

rg $Pattern $Path @excludeArgs --line-number --color always
