@echo off
echo Starting WorkKeeper - Employee Management System
echo =================================================

echo.
echo Starting Frontend (React)...
start cmd /k "cd frontend && npm run dev"

timeout /t 3 /nobreak > nul

echo.
echo Starting Backend (.NET API)...
start cmd /k "cd backend\src\WorkKeeper.Api && dotnet run"

echo.
echo Both services are starting up...
echo Frontend: http://localhost:5173 (or next available port)
echo Backend:  http://localhost:5226
echo.
echo Press any key to close this window...
pause > nul