@echo off
echo ================================
echo FixMyCity - Full Stack Startup
echo ================================
echo.

echo [1/2] Starting Backend Server (Port 5000)...
cd backend
start cmd /k npm run dev

timeout /t 5

echo [2/2] Starting Frontend Server...
cd ..
start cmd /k npm run dev

echo.
echo ================================
echo ✅ Both servers starting...
echo ================================
echo Frontend: http://localhost:3001
echo Backend:  http://localhost:5000
echo ================================
pause
