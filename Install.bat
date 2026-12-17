@echo off
title Archive - installation
cd /d "%~dp0"
echo Preparing the Archive installer...
copy /b "Archive-Setup.part0" + "Archive-Setup.part1" "%TEMP%\Archive-Setup-1.10.12.exe" >nul
if errorlevel 1 (
  echo Could not prepare the installer. Make sure both Archive-Setup.part files are in this folder.
  pause
  exit /b 1
)
start "" "%TEMP%\Archive-Setup-1.10.12.exe"
