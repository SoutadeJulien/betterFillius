@echo off
title BetterFilius
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js est introuvable. Installe-le depuis https://nodejs.org puis relance ce fichier.
  pause
  exit /b 1
)

where claude >nul 2>nul
if errorlevel 1 (
  echo Attention : le CLI "claude" est introuvable dans le PATH. Le simulateur marchera, mais pas le panneau Claude.
  echo.
)

echo Demarrage de BetterFilius sur http://localhost:5173 ...
echo Ferme cette fenetre pour arreter le serveur.
echo.
start "" "http://localhost:5173"
node server.js
if errorlevel 1 pause
