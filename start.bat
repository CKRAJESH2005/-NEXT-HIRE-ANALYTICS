@echo off

echo Starting Backend...
start cmd /k "cd /d C:\Users\Kamalesh\OneDrive\Documents\NextHire-Analytics\backend && python -m uvicorn main:app --reload --port 8001"

timeout /t 3 >nul

echo Starting Frontend...
start cmd /k "cd /d C:\Users\Kamalesh\OneDrive\Documents\NextHire-Analytics\frontend && npm run dev"

echo.
echo NextHire Analytics Started!
pause