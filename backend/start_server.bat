@echo off
REM Startup script for Sports Analytics Platform Backend
REM Windows batch file

echo ============================================================
echo Sports Analytics Platform - Backend Server
echo ============================================================
echo.

REM Check if virtual environment exists
if not exist "venv\Scripts\activate.bat" (
    echo Creating virtual environment...
    python -m venv venv
    echo.
)

REM Activate virtual environment
echo Activating virtual environment...
call venv\Scripts\activate.bat
echo.

REM Install dependencies
echo Installing/updating dependencies...
pip install -r requirements.txt --quiet
echo.

REM Start the server
echo Starting Flask server with WebSocket support...
echo Server will be available at: http://localhost:5000
echo WebSocket endpoint: ws://localhost:5000
echo.
echo Press Ctrl+C to stop the server
echo ============================================================
echo.

python run.py

pause
