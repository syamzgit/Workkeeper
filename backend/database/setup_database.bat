@echo off
setlocal enabledelayedexpansion

echo ================================
echo   WorkKeeper Database Setup
echo ================================
echo.

REM --- Locate psql.exe -------------------------------------------------
set "PSQL=psql"
where psql >nul 2>nul
if errorlevel 1 (
    for /f "delims=" %%P in ('dir /b /ad "C:\Program Files\PostgreSQL" 2^>nul ^| sort /r') do (
        if exist "C:\Program Files\PostgreSQL\%%P\bin\psql.exe" (
            set "PSQL=C:\Program Files\PostgreSQL\%%P\bin\psql.exe"
            goto :found
        )
    )
    echo ERROR: psql.exe not found. Install PostgreSQL or add its bin folder to PATH.
    pause
    exit /b 1
)
:found

set /p PGPASSWORD="Enter PostgreSQL password for postgres user: "
set PGUSER=postgres
set PGHOST=localhost
set PGPORT=5432
set DBNAME=workkeeper

echo.
echo Step 1: Creating database...
"%PSQL%" -h %PGHOST% -p %PGPORT% -U %PGUSER% -d postgres -c "CREATE DATABASE %DBNAME%;" 2>nul
if %ERRORLEVEL% EQU 0 (
    echo   Database created successfully!
) else (
    echo   Database may already exist, continuing...
)

echo.
echo Step 2: Building database (schema + seed data)...
"%PSQL%" -h %PGHOST% -p %PGPORT% -U %PGUSER% -d %DBNAME% -v ON_ERROR_STOP=1 -f "%~dp0workkeeper_database.sql"
if %ERRORLEVEL% NEQ 0 (
    echo   ERROR running database script.
    set PGPASSWORD=
    pause
    exit /b 1
)
echo   Database built successfully!

set PGPASSWORD=

echo.
echo ================================
echo   Setup Complete!
echo ================================
echo.
echo Next step:
echo   1. Put your password in backend\src\WorkKeeper.Api\appsettings.Development.json
echo   2. Start the backend (dotnet run in backend\src\WorkKeeper.Api).
echo.
echo Connection String:
echo   Host=%PGHOST%;Port=%PGPORT%;Database=%DBNAME%;Username=%PGUSER%;Password=YOUR_PASSWORD
echo.
echo Test Login Credentials (after the backend seeds):
echo   Admin:    admin@example.com / Admin@123
echo   Employee: amit.shah@example.com / Password@123
echo.

pause
