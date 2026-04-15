@echo off
REM Backend Server Startup Script for FixMyCity
REM This script starts the backend server on port 5000

echo.
echo ================================
echo  FixMyCity - Backend Startup
echo ================================
echo.
echo Starting Node Express server...
echo MongoDB will take 5-10 seconds to connect
echo.
echo Backend will run on: http://localhost:5000
echo API Base: http://localhost:5000/api
echo.
echo Press CTRL+C to stop the server
echo.
echo ================================
echo.

cd backend
npm run dev

pause
