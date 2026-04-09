@echo off
echo ==========================================
echo  Snack Shakes Cafe - Setup and Start
echo ==========================================
echo.

REM Check if .env exists
if not exist .env (
    echo [ERROR] .env file not found!
    echo Please create a .env file with your MongoDB URI first.
    pause
    exit /b 1
)

echo [1/4] Testing environment variables...
node scripts/test-connections.js
if errorlevel 1 (
    echo [ERROR] Environment check failed!
    pause
    exit /b 1
)

echo.
echo [2/4] Setting up admin user...
echo This will create your admin account for the dashboard.
node scripts/setup-admin-direct.js
if errorlevel 1 (
    echo [WARNING] Admin setup had issues, but server will still start.
)

echo.
echo [3/4] Building the application...
npm run build
if errorlevel 1 (
    echo [WARNING] Build had warnings, continuing...
)

echo.
echo ==========================================
echo  Starting Development Server...
echo ==========================================
echo.
echo Your application will be available at:
echo   - Homepage: http://localhost:3000
echo   - Login:    http://localhost:3000/auth/login
echo   - Admin:    http://localhost:3000/admin
echo   - POS:      http://localhost:3000/pos
echo.
echo Press Ctrl+C to stop the server
echo.

npm run dev
