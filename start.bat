@echo off
echo ========================================
echo   Visa Management Portal - Quick Start
echo ========================================
echo.

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker is not running!
    echo Please start Docker Desktop and try again.
    pause
    exit /b 1
)

echo [OK] Docker is running
echo.

echo Starting all services...
echo This may take a few minutes on first run...
echo.

docker-compose up

pause
