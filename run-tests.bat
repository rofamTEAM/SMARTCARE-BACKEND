@echo off
echo ========================================
echo Hospital Management System API Tester
echo ========================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Check if we're in the backend directory
if not exist "package.json" (
    echo ERROR: package.json not found
    echo Please run this script from the backend directory
    pause
    exit /b 1
)

REM Install axios if not present
echo Installing dependencies...
npm install axios --save-dev

REM Check if server is running
echo.
echo Checking if server is running...
curl -s http://localhost:3000/api/health >nul 2>&1
if %errorlevel% neq 0 (
    echo.
    echo WARNING: Server is not running on port 3000
    echo Please start the server first with: npm run dev
    echo.
    set /p choice="Do you want to continue anyway? (y/n): "
    if /i not "%choice%"=="y" (
        echo Test cancelled.
        pause
        exit /b 1
    )
)

echo.
echo Starting API endpoint tests...
echo ========================================
echo.

REM Run the test script
node test-all-endpoints.js

echo.
echo ========================================
echo Test completed. Check the results above.
echo Results saved to: api-test-results.json
echo ========================================
pause