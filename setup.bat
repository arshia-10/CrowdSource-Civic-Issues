@echo off
REM Quick Start Script for FixMyCity (Windows)
REM This script helps you install dependencies

echo ================================================
echo    FixMyCity - Frontend ^& Backend Setup
echo ================================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Error: Node.js is not installed. Please install Node.js first.
    pause
    exit /b 1
)

echo OK: Node.js is installed
echo.

REM Backend Setup
echo ================================================
echo    BACKEND SETUP
echo ================================================
echo.

cd backend

if not exist node_modules (
    echo Installing backend dependencies...
    call npm install
    echo OK: Backend dependencies installed
) else (
    echo OK: Backend dependencies already installed
)

if not exist .env (
    echo Warning: .env file not found in backend/
    echo Please create .env file with your MongoDB URI
    cd ..
    pause
    exit /b 1
) else (
    echo OK: .env file found
)

cd ..

echo.
echo OK: Backend is ready!
echo.

REM Frontend Setup
echo ================================================
echo    FRONTEND SETUP
echo ================================================
echo.

if not exist node_modules (
    echo Installing frontend dependencies...
    call npm install
    echo OK: Frontend dependencies installed
) else (
    echo OK: Frontend dependencies already installed
)

if not exist .env (
    echo Creating .env file with default values...
    (
        echo VITE_API_URL=http://localhost:5000/api
    ) > .env
    echo OK: .env file created
) else (
    echo OK: .env file found
)

echo.
echo OK: Frontend is ready!
echo.

echo ================================================
echo    Everything is ready!
echo ================================================
echo.
echo To start both services, run in separate terminals:
echo.
echo Terminal 1 (Backend):
echo   cd backend
echo   npm run dev
echo.
echo Terminal 2 (Frontend):
echo   npm run dev
echo.
echo Then open:
echo   Frontend: http://localhost:5173
echo   Backend:  http://localhost:5000/api/health
echo.
echo Happy coding! 
echo.
pause
