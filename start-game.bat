@echo off
echo Starting SeniorDev Server...
start "SeniorDev Server" cmd /k "cd server && node src/index.js"

echo Starting SeniorDev Client...
start "SeniorDev Client" cmd /k "cd client && npm run dev"

echo.
echo Game functionality started! 
echo Open http://localhost:5173 in your browser (multiple tabs for multiple players).
echo.
pause
