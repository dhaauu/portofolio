@echo off
cd /d "%~dp0"
start "Portfolio Server" /min cmd /k ""C:\Users\hdkmj\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe" -m http.server 8000 --bind 127.0.0.1"
timeout /t 2 /nobreak >nul
start "" "http://localhost:8000"

