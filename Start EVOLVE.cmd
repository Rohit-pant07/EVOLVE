@echo off
cd /d "%~dp0"
if not exist dist\sw.js call npm.cmd run build
if not exist dist\sw.js exit /b 1
call npm.cmd start -- --open
