---
name: video-styles
description: Video Styles Studio. Restyles a talking-head or product clip into one of 9 motion-graphics looks (ui-depth-reveal, swiss-grid, apple-keynote, podcast-split, news-broadcast, cinematic-trailer, whiteboard-explainer, glitch-hud, retro-vhs) or a custom style. Use when the user runs /<style-name>, says "use style <name>", asks to restyle or brand a video, or runs /new-video-style.
---

# Video Styles Studio

One shared pipeline, one spec per style in `styles/<name>.md`. Load ONLY the requested style file, never all of them.
Schema for every style: `styles/_schema.md`. New styles: follow `/new-video-style` (or "make a new video style").

## 0. Detect before you build (every run)
Run `bash scripts/detect.sh` from this skill folder. It prints which backends exist. Pick the best one present:
1. **HTML/CSS/SVG + headless Chromium (Playwright) + FFmpeg**: default. `scripts/overlay-render.mjs` renders a
   deterministic HTML overlay to a transparent PNG sequence; FFmpeg grades the video and composites.
2. **Remotion**: only if the project already has `remotion` in package.json, or the user asks. Ask before `npm i remotion`.
3. **FFmpeg + Python (Pillow)**: fallback for grade-only looks (retro-vhs, glitch-hud, cinematic-trailer bars).
4. **Segmentation** (`rembg`, MediaPipe): optional, for text BEHIND the speaker. If missing, use the style's
   fallback and say so. Ask before installing (rembg pulls onnxruntime and a ~170 MB model).
Chat-only session (no shell): do not claim renders. Deliver the HTML composition + FFmpeg command + shot/timing sheet.
Never invent a URL, never install large packages silently, never say a render succeeded without `ffprobe` proof.

## 1. Inputs and flags
`/<style> <video-path> [flags]`
- `--aspect 9:16|16:9|1:1` (default 9:16, 1080x1920; 16:9 = 1920x1080; 1:1 = 1080x1080), 30 fps, H.264 + AAC.
- `--headline "..."` `--subtext "..."` `--speaker "..."` `--brand-color "#hex"` `--accent "#hex"`
- `--captions` burn word-timed captions (needs a transcript; see 3).
- `--preview` 3-second low-res draft (540 px wide) plus a 4-frame contact sheet. Always offer this first when the
  style is not locked yet.

## 2. Non-destructive output (hard rule)
- Never write to, re-encode in place, rename or delete the source file. Open it read-only.
- Output: `renders/<clip-name>-<style>-<YYYYMMDD>.mp4` (preview: `...-preview.mp4`, `...-sheet.png`).
  If the name exists, add `-2`, `-3`. Work files go in `renders/.work/<clip-name>-<style>/`.

## 3. Copy that comes from the clip
If text flags are missing: transcribe if a tool exists (`whisper`, `whisper.cpp`, `faster-whisper`, or a connected
transcription MCP). Otherwise ask for 1 or 2 details (topic, one key number, speaker name). Write short on-screen copy
grounded in what the speaker actually says: headline <= 5 words, labels <= 3 words, stats only if spoken or given.
Never invent a statistic. Mark any placeholder you had to use as `[EDIT]` in the timing sheet.

## 4. Build steps
1. `ffprobe` the source: duration, fps, size, rotation, audio streams.
2. Read `styles/<name>.md`. Fill its copy slots. Plan beats: list 3 to 6 timestamps where overlays enter
   (speech peaks or sentence starts; with a transcript use word times, else every ~3 to 5 s).
3. Write the overlay as one HTML file from `templates/base.html`. All motion is driven by `window.seek(t)`
   (seconds), never by wall-clock CSS animations, so every frame is reproducible.
4. Render overlay frames: `node scripts/overlay-render.mjs --html overlay.html --out work/front --w W --h H --fps 30 --dur D`
   (add `--layer back` for a second, behind-the-subject page when the style needs one).
5. Grade and composite with the style's FFmpeg recipe. Keep `-map 0:a? -c:a aac -b:a 192k` and never retime audio.
6. QA (below), then report the path, duration and a still.

## 5. Motion and layout rules (all styles)
- Easing: `easeOutCubic` for entries, `easeInOutCubic` for moves, spring (`templates/base.html` `spring()`) for cards.
  No linear snaps. Entries 300 to 600 ms, exits 250 to 400 ms, stagger 120 to 200 ms.
- Titles and cards breathe: scale 1.00 to 1.015 over 4 to 6 s, or a 2 to 4 px float.
- Mobile safe area at 1080x1920: keep key text out of top 220 px, bottom 380 px, right 160 px. Scale for other aspects.
- Minimum text size: 34 px at 1080 wide for labels, 64 px for headlines.
- Overlays never cover the speaker's eyes or mouth.

## 6. QA before saying done
- `ffprobe` output: right size, fps 30, duration within 0.1 s of source, audio stream present if source had one.
- Extract 4 stills (`ffmpeg -ss T -frames:v 1`), look at them, check clipping, safe areas, legibility, placeholders.
- Report anything left as `[EDIT]`.

## 7. Agents other than Claude Code
Codex, Gemini CLI, Cursor and others read this same folder. Treat `/<style-name>` and "use style <style-name>" the
same. The 9 names: ui-depth-reveal, swiss-grid, apple-keynote, podcast-split, news-broadcast, cinematic-trailer,
whiteboard-explainer, glitch-hud, retro-vhs.
