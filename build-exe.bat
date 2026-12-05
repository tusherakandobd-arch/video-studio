@echo off
title Video Studio - Build EXE
where node >nul 2>nul || (echo Node.js install nei. Age https://nodejs.org theke LTS install korun. & pause & exit /b 1)
echo [1/2] Dependencies install hocche...
call npm install || (echo npm install fail korse & pause & exit /b 1)
echo [2/2] EXE toiry hocche (kichu minute lagte pare)...
call npm run dist || (echo Build fail korse & pause & exit /b 1)
echo.
echo Done! dist folder e "Video Studio Setup 1.0.0.exe" (installer) ar "Video Studio 1.0.0.exe" (portable) pabe.
start "" "%~dp0dist"
pause
