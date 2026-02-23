param(
  [Parameter(Mandatory = $true)]
  [string]$BackupFile,
  [string]$ContainerName = 'drinkfy-postgres',
  [string]$Database = 'drinkfy',
  [string]$User = 'postgres'
)

$ErrorActionPreference = 'Stop'

if (-not (Test-Path $BackupFile)) {
  throw "Backup file not found: $BackupFile"
}

$fileName = Split-Path $BackupFile -Leaf
$containerPath = "/tmp/$fileName"

Write-Host "Copying backup to container..."
docker cp $BackupFile "$ContainerName`:$containerPath"

Write-Host "Recreating database $Database..."
docker exec $ContainerName psql -U $User -d postgres -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = '$Database';"
docker exec $ContainerName dropdb -U $User --if-exists $Database
docker exec $ContainerName createdb -U $User $Database

docker exec $ContainerName pg_restore -U $User -d $Database --clean --if-exists $containerPath
docker exec $ContainerName rm -f $containerPath

Write-Host "Restore completed for database: $Database"