@echo off
REM Frontend Server Startup Script for FixMyCity
REM This script starts the React Vite development server on port 3001

echo.
echo ================================
echo  FixMyCity - Frontend Startup
echo ================================
echo.
echo Make sure backend is running first!
echo Backend should be on: http://localhost:5000
echo.
echo Starting Vite development server...
echo Frontend will run on: http://localhost:3001
echo.
echo Press CTRL+C to stop the server
echo.
echo ================================
echo.

npm run dev

pause
