#!/usr/bin/env bash
# Prints which video backends exist. Read-only: installs nothing.
have(){ command -v "$1" >/dev/null 2>&1; }
ok(){ printf '  %-22s %s\n' "$1" "$2"; }
echo "Video Styles backend check"
have ffmpeg && ok ffmpeg "$(ffmpeg -version | head -1 | cut -d' ' -f3)" || ok ffmpeg MISSING
have ffprobe && ok ffprobe yes || ok ffprobe MISSING
have node && ok node "$(node -v)" || ok node MISSING
if have node && node -e "require('playwright')" >/dev/null 2>&1; then ok playwright "yes (global)"
elif have node && [ -d node_modules/playwright ]; then ok playwright "yes (local)"
else ok playwright "MISSING (npm i playwright, then npx playwright install chromium)"; fi
[ -f package.json ] && grep -q '"remotion"' package.json && ok remotion "yes (this project)" || ok remotion "not in this project"
PY=""; for c in python3 python; do $c -c 1 >/dev/null 2>&1 && PY=$c && break; done
if [ -n "$PY" ]; then
  ok python "$($PY -V 2>&1)"
  for m in PIL cv2 moviepy rembg mediapipe faster_whisper whisper; do
    $PY -c "import $m" >/dev/null 2>&1 && ok "py:$m" yes || ok "py:$m" no
  done
else ok python MISSING; fi
have rembg && ok "rembg (cli)" yes || ok "rembg (cli)" "no (optional: uv tool install \"rembg[cpu,cli]\", ask first)"
have whisper-cli && ok whisper.cpp yes
