@echo off
setlocal
cd /d %~dp0
set REPO=https://github.com/saitej3210/ikkatsarees.git
set MSG=%*
if "%MSG%"=="" set MSG=Update Krishika Apparels site
where git >nul 2>nul || (echo Git is not installed. Install from https://git-scm.com/download/win and run again. & exit /b 1)
if not exist .git git init
git branch -M main
git remote remove origin >nul 2>nul
git remote add origin %REPO%
git add -A
git commit -m "%MSG%" >nul 2>nul || echo Nothing new to commit.
git push -u origin main
if errorlevel 1 (
  echo Push was rejected. Trying to merge with what is already on GitHub...
  git pull --rebase --autostash origin main
  git push -u origin main
)
if errorlevel 1 (
  echo.
  echo PUSH FAILED. If the GitHub repo only has an auto-created README you do not need, run:  git push -u origin main --force
) else (
  echo.
  echo DONE. Code pushed. Site will be live in about 1 minute at https://saitej3210.github.io/ikkatsarees/
)
