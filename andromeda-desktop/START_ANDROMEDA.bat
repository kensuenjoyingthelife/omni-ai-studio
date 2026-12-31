@echo off
cd /d "%~dp0"
if not exist node_modules (call npm install || goto :fail)
call npm start || goto :fail
exit /b 0
:fail
echo Andromeda could not start. Check that Node.js is installed and you are online.
pause
