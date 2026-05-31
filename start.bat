@echo off
title LearnPath - Starting...
color 0A

echo.
echo  ========================================
echo    LearnPath - Learning Platform
echo  ========================================
echo.

REM ── Backend ──────────────────────────────
echo [1/3] Setting up Python backend...
cd backend

if not exist venv (
    echo     Creating virtual environment...
    python -m venv venv
)

echo     Activating virtual environment...
call venv\Scripts\activate.bat

echo     Installing dependencies...
pip install -r requirements.txt --quiet

echo     Starting Flask server on port 5000...
start "LearnPath Backend" cmd /k "venv\Scripts\activate && python app.py"

cd ..

REM ── Frontend ─────────────────────────────
echo.
echo [2/3] Setting up React frontend...
cd frontend

if not exist node_modules (
    echo     Installing npm packages (first run only)...
    npm install
)

echo     Starting Vite dev server on port 5173...
start "LearnPath Frontend" cmd /k "npm run dev"

cd ..

REM ── Done ─────────────────────────────────
echo.
echo  ========================================
echo    Both servers are starting up!
echo  ----------------------------------------
echo    Frontend : http://localhost:5173
echo    Backend  : http://localhost:5000
echo    API Test : http://localhost:5000/api/health
echo  ----------------------------------------
echo    Demo Login:
echo      Email   : priya@demo.com
echo      Password: demo123
echo  ========================================
echo.
echo  Close the two terminal windows to stop.
pause
