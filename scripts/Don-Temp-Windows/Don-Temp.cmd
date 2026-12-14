@echo off
setlocal
set "ps=%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe"
if not exist "%ps%" (
  echo Khong tim thay Windows PowerShell.
  pause
  exit /b 1
)
if /i "%~1"=="/menu" goto menu
"%ps%" -NoLogo -NoProfile -STA -ExecutionPolicy RemoteSigned -File "%~dp0Don-Temp.ps1"
goto done
:menu
"%ps%" -NoLogo -NoProfile -STA -ExecutionPolicy RemoteSigned -File "%~dp0Don-Temp.ps1" -Console
:done
if errorlevel 1 (
  echo Khong the chay. Hay kiem tra thong bao o tren.
  pause
  exit /b 1
)
endlocal
