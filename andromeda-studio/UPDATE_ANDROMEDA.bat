@echo off
title ANDROMEDA STUDIO — Auto Update
cd /d "%~dp0\.."
echo Updating Andromeda Studio from GitHub...
git pull origin main
echo.
echo Done! Opening Live Editor...
start "" "%~dp0live-editor.html"
