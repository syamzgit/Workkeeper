Write-Host "Starting WorkKeeper - Employee Management System" -ForegroundColor Green
Write-Host "=================================================" -ForegroundColor Green

Write-Host ""
Write-Host "Starting Frontend (React)..." -ForegroundColor Yellow
Start-Process -FilePath "cmd" -ArgumentList "/k cd frontend && npm run dev" -NoNewWindow

Start-Sleep -Seconds 3

Write-Host ""
Write-Host "Starting Backend (.NET API)..." -ForegroundColor Yellow
Start-Process -FilePath "cmd" -ArgumentList "/k cd backend\src\WorkKeeper.Api && dotnet run" -NoNewWindow

Write-Host ""
Write-Host "Both services are starting up..." -ForegroundColor Cyan
Write-Host "Frontend: http://localhost:5173 (or next available port)" -ForegroundColor White
Write-Host "Backend:  http://localhost:5226" -ForegroundColor White
Write-Host ""
Write-Host "Press Ctrl+C to stop this script..." -ForegroundColor Gray

# Keep the script running
try {
    while ($true) {
        Start-Sleep -Seconds 1
    }
} catch {
    Write-Host "Script stopped." -ForegroundColor Red
}