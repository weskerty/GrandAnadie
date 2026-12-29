@echo off
setlocal EnableExtensions DisableDelayedExpansion
pushd "%~dp0" || (
  echo Extract the whole game folder and try again.
  pause
  exit /b 1
)
node.exe -e "if (!Object.hasOwn || !Array.prototype.at) process.exit(1)" >nul 2>&1
if errorlevel 1 (
  echo This preview needs a current Node.js installation. Visit https://nodejs.org/
  echo Then reopen PLAY.cmd. See START-HERE.txt for details.
  goto failed
)
echo When you see Manhattan loopback on 8876, open http://127.0.0.1:8876/
echo Keep this window open while you play. Press Ctrl+C to stop.
node.exe server.cjs 8876
if errorlevel 1 (
  echo See START-HERE.txt for help choosing another port.
  goto failed
)
popd
exit /b 0
:failed
popd
pause
exit /b 1
