#!/usr/bin/env bash
cd "$(dirname "$0")" || exit 1
REPO=https://github.com/saitej3210/ikkatsarees.git
MSG="${*:-Update Krishika Apparels site}"
command -v git >/dev/null || { echo "Git is not installed."; exit 1; }
[ -d .git ] || git init
git branch -M main
git remote remove origin 2>/dev/null
git remote add origin "$REPO"
git add -A
git commit -m "$MSG" || echo "Nothing new to commit."
if ! git push -u origin main; then
  echo "Push was rejected. Trying to merge with what is already on GitHub..."
  git pull --rebase --autostash origin main && git push -u origin main
fi && echo "DONE. Live in about 1 minute at https://saitej3210.github.io/ikkatsarees/" || echo "PUSH FAILED. If the repo only has an auto-created README you do not need: git push -u origin main --force"
