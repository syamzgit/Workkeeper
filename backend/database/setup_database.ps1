# WorkKeeper Database Setup Script
# Creates the 'workkeeper' database and runs the schema script.
# The backend seeds the demo data automatically on its first run.

param(
    [string]$PgHost  = "localhost",
    [int]   $Port    = 5432,
    [string]$Username = "postgres",
    [string]$Database = "workkeeper"
)

Write-Host "================================" -ForegroundColor Cyan
Write-Host "  WorkKeeper Database Setup"      -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Locate psql.exe (PATH first, then the standard PostgreSQL install folder)
$psql = (Get-Command psql -ErrorAction SilentlyContinue).Source
if (-not $psql) {
    $psql = Get-ChildItem "C:\Program Files\PostgreSQL\*\bin\psql.exe" -ErrorAction SilentlyContinue |
            Sort-Object FullName -Descending | Select-Object -First 1 -ExpandProperty FullName
}
if (-not $psql) {
    Write-Host "ERROR: psql.exe not found. Install PostgreSQL or add its bin folder to PATH." -ForegroundColor Red
    exit 1
}

# Prompt for the postgres password
$secure = Read-Host "Enter PostgreSQL password for user '$Username'" -AsSecureString
$bstr   = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
$env:PGPASSWORD = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($bstr)

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host ""
Write-Host "Step 1: Creating database '$Database'..." -ForegroundColor Yellow
$createResult = & $psql -h $PgHost -p $Port -U $Username -d postgres -c "CREATE DATABASE $Database;" 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "  Database created." -ForegroundColor Green
} elseif ($createResult -like "*already exists*") {
    Write-Host "  Database already exists, continuing..." -ForegroundColor Yellow
} else {
    Write-Host "  Error: $createResult" -ForegroundColor Red
    $env:PGPASSWORD = ""
    exit 1
}

Write-Host ""
Write-Host "Step 2: Building database (schema + seed data)..." -ForegroundColor Yellow
$dbFile = Join-Path $ScriptDir "workkeeper_database.sql"
& $psql -h $PgHost -p $Port -U $Username -d $Database -v ON_ERROR_STOP=1 -f $dbFile
if ($LASTEXITCODE -eq 0) {
    Write-Host "  Database built (schema + seed data)." -ForegroundColor Green
} else {
    Write-Host "  Error running database script." -ForegroundColor Red
    $env:PGPASSWORD = ""
    exit 1
}

$env:PGPASSWORD = ""

Write-Host ""
Write-Host "================================" -ForegroundColor Cyan
Write-Host "  Setup Complete!"                -ForegroundColor Green
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next step:" -ForegroundColor Yellow
Write-Host "  1. Put your password in backend/src/WorkKeeper.Api/appsettings.Development.json"
Write-Host "  2. Start the backend (dotnet run in backend/src/WorkKeeper.Api)."
Write-Host ""
Write-Host "Connection string:" -ForegroundColor Yellow
Write-Host "  Host=$PgHost;Port=$Port;Database=$Database;Username=$Username;Password=YOUR_PASSWORD"
Write-Host ""
Write-Host "Test logins (after the backend seeds):" -ForegroundColor Yellow
Write-Host "  Admin:    admin@example.com / Admin@123"
Write-Host "  Employee: amit.shah@example.com / Password@123"
Write-Host ""
