@echo off
setlocal EnableExtensions DisableDelayedExpansion

set "source=%~dp0manual"
set "destination=C:\Program Files (x86)\Diablo II\D2RMM"

if not exist "%source%\." (
    echo ERROR: Source folder not found: "%source%" 1>&2
    goto :failed
)

if not exist "%destination%\." (
    echo ERROR: Destination folder not found: "%destination%" 1>&2
    goto :failed
)

robocopy "%source%" "%destination%" /E /IS /IT /R:2 /W:1
set "copyResult=%errorlevel%"
if %copyResult% GEQ 8 (
    echo ERROR: Copy failed. Robocopy exit code: %copyResult% 1>&2
    goto :failed
)

echo Success: Manual files applied to "%destination%".
pause
exit /b 0

:failed
pause
exit /b 1
