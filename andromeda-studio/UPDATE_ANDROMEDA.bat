@echo off
title ANDROMEDA — Auto Update
cd /d "%~dp0\.."
echo Updating Andromeda from GitHub...
git pull origin main
echo.
echo Done! Opening Andromeda...
start "" "https://andromeda-studio-delta.vercel.app/"
