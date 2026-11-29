@echo off
setlocal
title HipHopSteps

python -c "import sys; sys.exit(sys.version_info < (3, 7))" >nul 2>&1
if not errorlevel 1 goto :run_python

py -3 -c "import sys; sys.exit(sys.version_info < (3, 7))" >nul 2>&1
if not errorlevel 1 goto :run_py

echo Python 3.7 ou plus recent est requis pour ouvrir le site.
pause
exit /b 1

:run_py
py -3 "%~dp0scripts\ouvrir-site.py"
goto :done

:run_python
python "%~dp0scripts\ouvrir-site.py"

:done
if errorlevel 1 pause
