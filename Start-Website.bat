@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"
title Ascent Hour Productions - Website Launcher

echo ========================================================
echo   Ascent Hour Productions - Website Launcher
echo ========================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js is not installed on this computer.
  echo Please install Node.js LTS from https://nodejs.org/ and run this file again.
  echo.
  pause
  exit /b 1
)

where npm.cmd >nul 2>nul
if errorlevel 1 (
  echo [ERROR] npm.cmd was not found in PATH.
  echo Please reinstall Node.js LTS from https://nodejs.org/ and try again.
  echo.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [1/3] Installing packages ^(first-time setup, may take ~30 seconds^)...
  call npm.cmd install
  if errorlevel 1 (
    echo.
    echo [ERROR] npm install failed. Check your internet connection and try again.
    pause
    exit /b 1
  )
) else (
  echo [1/3] Packages already installed.
)

if not exist ".next\BUILD_ID" (
  echo.
  echo [2/3] Building production website...
  call npm.cmd run build
  if errorlevel 1 (
    echo.
    echo [ERROR] Production build failed.
    pause
    exit /b 1
  )
) else (
  echo [2/3] Production build ready.
)

set PORT=3000
for %%P in (3000 3005 3010 3020 3030) do (
  netstat -ano | findstr /R /C:":%%P .*LISTENING" >nul 2>nul
  if errorlevel 1 (
    set PORT=%%P
    goto :port_found
  )
)

:port_found
echo.
echo [3/3] Starting Ascent Hour Productions on port !PORT!...
echo.
echo   Local link : http://localhost:!PORT!
echo   Your browser will open automatically as soon as the server is ready.
echo   Keep this window open while viewing the website ^(press Ctrl+C to stop^).
echo.

start "" /b powershell -NoProfile -Command "for($i=0;$i -lt 40;$i++){try{$r=Invoke-WebRequest -Uri 'http://localhost:!PORT!' -UseBasicParsing -TimeoutSec 2;if($r.StatusCode -eq 200){Start-Process 'http://localhost:!PORT!';break}}catch{};Start-Sleep -Milliseconds 500}"

call npx.cmd next start -H 0.0.0.0 -p !PORT!

echo.
pause
