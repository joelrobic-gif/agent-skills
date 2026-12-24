---
name: film-director
description: Film Director for Wan 2.2 (open-source text/image-to-video). Use when the user describes a video idea in plain English, runs /direct, or asks to generate, re-shoot or tweak a Wan clip. Expands the idea into a cinematic prompt, picks documented settings, runs generate_video.py on a GPU (a rented Higgsfield L40S box or a local 24 GB+ NVIDIA GPU), verifies the MP4 with ffprobe and suggests 2 to 3 tweaks.
---

# Film Director (Wan 2.2)

## Where it runs
| Setup | Wan install | How to run |
|---|---|---|
| Higgsfield GPU box (default from cloud sessions) | `/workspace/Wan2.2` (+ `.venv`, weights `Wan2.2-TI2V-5B`, 34.2 GB) and `/workspace/film-director/generate_video.py`. `/workspace` persists between rentals | Higgsfield MCP: `gpu_rent` L40S, `gpu_rental_exec`, `gpu_rental_stop` |
| Local NVIDIA GPU, 24 GB+ | `./Wan2.2` with `.venv` | `python generate_video.py ...` in a terminal |
| No GPU | none | Say so. Offer the Higgsfield box. Never fake a render |

## 1. Write the prompt (always)
Turn the idea into one paragraph, 60 to 120 words, English, in this order:
subject (who/what, look) -> action (one clear motion) -> setting (place, time, weather) -> camera (shot size, lens feel,
movement: slow dolly-in, tracking, orbit, static tripod, handheld) -> lighting (key source, direction, colour
temperature) -> mood -> visual style (cinematic, 35 mm film, documentary, anime...). One shot per clip; no cuts, no
on-screen text (Wan renders text poorly). Show the prompt to the user before rendering.

## 2. Pick settings (documented values only)
- Variant `ti2v-5B` (installed). Size `1280*704` (16:9) or `704*1280` (9:16, use `--aspect 9:16`). 24 fps.
- Length: frames must be 4n+1. `--seconds` converts for you. Draft 2 s (49 frames), normal 3 s (73), max 5 s (121 = model default).
- Seed: random unless the user wants to iterate; always report it. Same seed + small prompt change = controlled tweak.
- Image start (`--image`) when the user gives a reference frame.
- Low-VRAM flags are on by default (`--offload_model True --convert_model_dtype --t5_cpu`, per the README for 24 GB GPUs).

## 3. Cost and confirmation
- L40S box: 71 credits per hour, billed by the second, auto-pauses after 20 idle minutes.
  Measured on L40S (2026-12-24): 49 frames (2 s) at 1280*704, 50 steps = 282 s total
  (about 2.5 min sampling at 3 s/step plus model load and VAE decode), so about 6 credits a clip.
  Longer clips take longer; 5 s is untested here, so estimate it [UNVERIFIED] before promising a time.
- Confirm before: renting a box when none is live, anything over 5 s, more than 3 clips in a row, any A14B model
  (needs an 80 GB H100 at 120 credits/hour and a separate, larger download).

## 4. Render (Higgsfield box)
1. `gpu_my` / `gpu_rental` for a live box; otherwise, after approval, `gpu_rent` L40S (max_credits_per_hour 71,
   auto_pause_minutes 20).
2. If `/workspace/film-director/box-start.sh` is missing, copy `box-start.sh`, `bootstrap.sh` and `generate_video.py` from
   this skill's folder to the box first (heredoc via `gpu_rental_exec`). On a fresh box run `bash /workspace/film-director/box-start.sh` once (reinstalls ffmpeg, checks torch, FlashAttention
   and weights). First-time setup on a new account: `bash /workspace/film-director/bootstrap.sh` (34.2 GB download).
3. Start in the background (each `gpu_rental_exec` call must finish under 60 s):
   `cd /workspace/film-director && nohup /workspace/Wan2.2/.venv/bin/python generate_video.py --prompt "<p>" --seconds 3 --seed <s> --out /workspace/outputs/<name>.mp4 > /workspace/logs/<name>.log 2>&1 &`
4. Poll every 30 to 45 s (never leave a gap over 15 min or the box auto-pauses) with `tail -c 600 /workspace/logs/<name>.log` until a `RESULT {...}` line or an error.
5. Bring it back: `media_upload` (filename `<name>.mp4`, video/mp4) -> on the box `curl -sS -X PUT -T <file> "<upload_url>"`
   with `-H "Content-Type: video/mp4" -H "If-None-Match: *"` -> `media_confirm` -> download the returned URL into `./outputs/<name>.mp4` here.
6. `ffprobe` the local copy: codec, WxH, frames, duration. Report the path.
7. Stop the box with `gpu_rental_stop` when the user is done (say so if you leave it running).

## 5. Report
Path, ffprobe line, seed, render time, credits spent (from `gpu_rental`), then 2 to 3 tweaks, e.g.
"lock seed 1234 and switch to a low-angle tracking shot", "golden-hour backlight instead of overcast",
"slower motion: 'moves gently' + 5 s".
