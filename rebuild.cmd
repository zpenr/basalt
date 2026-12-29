@echo off
setlocal
cd /d "%~dp0"
call npm.cmd install --no-audit --no-fund
if errorlevel 1 exit /b 1
set PATH=%USERPROFILE%\.cargo\bin;%USERPROFILE%\.tools\mingw64\mingw64\bin;%PATH%
set CC=gcc
set CXX=g++
set AR=ar
REM Workaround for cargo 1.101 build-dir layout vs tauri-build 2.4.0 on windows-gnu
if not exist "src-tauri\target\release\build\build" mkdir "src-tauri\target\release\build\build"
call node_modules\.bin\tauri.cmd build --no-bundle
if errorlevel 1 exit /b 1
copy /Y "src-tauri\target\release\pluely.exe" "PluelyTest.exe" >nul
if exist "src-tauri\target\release\WebView2Loader.dll" copy /Y "src-tauri\target\release\WebView2Loader.dll" "WebView2Loader.dll" >nul
if not exist "WebView2Loader.dll" (
  for /r "src-tauri\target\release\build" %%f in (WebView2Loader.dll) do (
    echo %%f | findstr /i "\\x64\\" >nul && copy /Y "%%f" "WebView2Loader.dll" >nul
  )
)
echo.
echo Build OK: PluelyTest.exe
endlocal
