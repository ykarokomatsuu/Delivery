param(
  [string]$ContainerName = 'drinkfy-postgres',
  [string]$Database = 'drinkfy',
  [string]$User = 'postgres',
  [string]$OutputDir = 'backups'
)

$ErrorActionPreference = 'Stop'

if (-not (Test-Path $OutputDir)) {
  New-Item -Path $OutputDir -ItemType Directory | Out-Null
}

$timestamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$fileName = "backup-$Database-$timestamp.dump"
$containerPath = "/tmp/$fileName"
$localPath = Join-Path $OutputDir $fileName

Write-Host "Creating backup in container $ContainerName..."
docker exec $ContainerName pg_dump -U $User -d $Database -Fc -f $containerPath

docker cp "$ContainerName`:$containerPath" $localPath
docker exec $ContainerName rm -f $containerPath

Write-Host "Backup created: $localPath"