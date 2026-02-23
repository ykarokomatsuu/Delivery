param(
  [Parameter(Mandatory = $true)]
  [string]$Repo,
  [string]$Branch = 'main'
)

$ErrorActionPreference = 'Stop'

if (-not $env:GITHUB_TOKEN) {
  throw 'GITHUB_TOKEN not set. Export a token with repo admin scope and run again.'
}

$body = @{
  required_status_checks = @{
    strict = $true
    contexts = @('CI / quality', 'Security / npm-audit', 'E2E / e2e')
  }
  enforce_admins = $true
  required_pull_request_reviews = @{
    required_approving_review_count = 1
    dismiss_stale_reviews = $true
    require_code_owner_reviews = $true
  }
  restrictions = $null
  required_linear_history = $true
  allow_force_pushes = $false
  allow_deletions = $false
  block_creations = $false
  required_conversation_resolution = $true
} | ConvertTo-Json -Depth 10

Write-Host "Applying branch protection to $Repo ($Branch)..."

$tempFile = [System.IO.Path]::GetTempFileName()
[System.IO.File]::WriteAllText($tempFile, $body)

try {
  gh api --method PUT "/repos/$Repo/branches/$Branch/protection" `
    -H "Accept: application/vnd.github+json" `
    -H "X-GitHub-Api-Version: 2022-11-28" `
    --input $tempFile
}
finally {
  Remove-Item $tempFile -Force -ErrorAction SilentlyContinue
}

Write-Host 'Branch protection applied.'
