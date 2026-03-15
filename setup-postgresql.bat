@echo off
REM CareFlow Hub - PostgreSQL Automated Setup Script
REM This script will configure PostgreSQL after manual installation

echo.
echo ╔════════════════════════════════════════╗
echo ║  CareFlow Hub - PostgreSQL Setup      ║
echo ╚════════════════════════════════════════╝
echo.

REM Check if psql is available
psql --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ PostgreSQL not found!
    echo.
    echo Please install PostgreSQL first:
    echo 1. Download from: https://www.postgresql.org/download/windows/
    echo 2. Run the installer
    echo 3. Set password to: postgres123
    echo 4. Run this script again
    echo.
    pause
    exit /b 1
)

echo ✅ PostgreSQL found!
echo.

REM Create database
echo Creating careflow_hub database...
psql -U postgres -c "CREATE DATABASE careflow_hub;" 2>nul
if %errorlevel% equ 0 (
    echo ✅ Database created successfully!
) else (
    echo ⚠️  Database might already exist (that's OK)
)

echo.
echo ✅ PostgreSQL setup complete!
echo.
echo Next steps:
echo 1. Edit: backend\.env
echo 2. Add: DATABASE_URL="postgresql://postgres:postgres123@localhost:5432/careflow_hub"
echo 3. Run: cd backend
echo 4. Run: bun run prisma:migrate
echo 5. Run: bun run seed
echo 6. Run: bun run dev
echo.
pause
