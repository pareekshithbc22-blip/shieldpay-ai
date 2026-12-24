@echo off
setlocal
title ShieldPay AI
cd /d "%~dp0"

set "PY="
py -3 --version >nul 2>&1 && set "PY=py -3"
if not defined PY python --version >nul 2>&1 && set "PY=python"
if not defined PY goto nopython
%PY% -c "import sys; sys.exit(sys.version_info < (3, 11))" || goto nopython
where npm >nul 2>&1 || goto nonode
node -e "const v=process.versions.node.split('.').map(Number); process.exit(v[0]>22||(v[0]===22&&v[1]>=12)?0:1)" || goto nonode

rem Stop an older ShieldPay that is still running. Other programs are not touched.
powershell -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { ($_.Name -eq 'python.exe' -and $_.CommandLine -match 'app\.main:app') -or ($_.Name -eq 'node.exe' -and $_.CommandLine -match 'shieldpay-ai.*vite') } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }" >nul 2>&1
timeout /t 1 /nobreak >nul
netstat -an | findstr /R /C:":5173 .*LISTENING" >nul && goto running

if not exist "backend\.env" copy "backend\.env.example" "backend\.env" >nul

echo.
echo Step 1 of 3: preparing the backend. The first time needs internet and can be slow.
if not exist "backend\.venv\Scripts\python.exe" %PY% -m venv "backend\.venv" || goto failed
"backend\.venv\Scripts\python.exe" -m pip install -q --disable-pip-version-check -r "backend\requirements.txt" || goto failed

echo.
echo Step 2 of 3: preparing the website.
pushd frontend
call npm install --no-audit --no-fund || goto failed
call npm run build || goto failed
popd

echo.
echo Step 3 of 3: starting.
set "SHOW=http://localhost:5173/"
set "LISTEN=127.0.0.1"
if "%SHIELDPAY_PHONE%"=="1" set "SHOW=http://localhost:5173/#phone"
if "%SHIELDPAY_PHONE%"=="1" set "LISTEN=0.0.0.0"
echo.
echo ShieldPay AI will open at %SHOW%
echo KEEP THIS WINDOW OPEN. Close it to stop the app.
echo.
start "" /min cmd /c "timeout /t 4 /nobreak >nul & start "" %SHOW%"
pushd backend
".venv\Scripts\python.exe" -m uvicorn app.main:app --host %LISTEN% --port 5173
echo.
echo ShieldPay AI has stopped. If you did not stop it, send Claude a screenshot of this window.
pause
exit /b 0

:nopython
echo.
echo Python 3.11 or newer was not found.
echo Install it from https://www.python.org/downloads/ and tick "Add python.exe to PATH".
echo Then open this file again.
pause
exit /b 1

:nonode
echo.
echo Node.js 22.12 or newer was not found.
echo Install the LTS version from https://nodejs.org/ and then open this file again.
pause
exit /b 1

:running
echo.
echo Another program is already using port 5173.
echo Close other black windows, then open this file again.
pause
exit /b 1

:failed
echo.
echo Something went wrong. Take a screenshot of this window and send it to Claude.
pause
exit /b 1
