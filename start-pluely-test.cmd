@echo off
setlocal
cd /d "%~dp0"
if exist "%~dp0PluelyTest.exe" (
  start "" "%~dp0PluelyTest.exe"
) else (
  echo PluelyTest.exe not found. Run rebuild.cmd first.
  pause
)
