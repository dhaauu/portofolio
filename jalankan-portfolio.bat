@echo off
cd /d "%~dp0"

where py >nul 2>&1
if %errorlevel%==0 (
    start "Portfolio Server" /min py -m http.server 8000 --bind 127.0.0.1
    goto :open_browser
)

where python >nul 2>&1
if %errorlevel%==0 (
    start "Portfolio Server" /min python -m http.server 8000 --bind 127.0.0.1
    goto :open_browser
)

set "PYTHON_EXE="
for /d %%D in ("%LocalAppData%\Programs\Python\Python3*") do (
    if not defined PYTHON_EXE if exist "%%D\python.exe" set "PYTHON_EXE=%%D\python.exe"
)
for /d %%D in ("%ProgramFiles%\Python3*") do (
    if not defined PYTHON_EXE if exist "%%D\python.exe" set "PYTHON_EXE=%%D\python.exe"
)

if defined PYTHON_EXE (
    start "Portfolio Server" /min "%PYTHON_EXE%" -m http.server 8000 --bind 127.0.0.1
    goto :open_browser
)

echo Python belum terpasang atau belum masuk ke PATH.
echo Silakan instal Python terlebih dahulu, lalu jalankan file ini kembali.
pause
exit /b 1

:open_browser
timeout /t 2 /nobreak >nul
start "" "http://localhost:8000"
