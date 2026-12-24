---
description: "Create a new video style command from a plain-English description or a reference frame"
argument-hint: "<style-name> <description> (or attach a reference screenshot)"
---
Use the video-styles skill (~/.claude/skills/video-styles/SKILL.md).
1. Read `styles/_schema.md` and one existing style (the closest match) as an example.
2. From the description or reference image, fill EVERY schema heading: canvas, palette (hex), typography, layers,
   video treatment (FFmpeg filters), overlays (px at 1080x1920 inside the safe area), motion (easing + timings),
   copy slots, audio (source audio untouched), fallbacks, FFmpeg recipe, QA checks.
   Describe the look in your own words; do not copy a brand's logo or trademarked name into the style.
3. Save `styles/<style-name>.md` in the skill folder and `~/.claude/commands/<style-name>.md` using the same 8-line
   wrapper as the built-in style commands. Never overwrite an existing name: ask first.
4. Offer a 3-second `--preview` on a clip of the user's choice.

Arguments: $ARGUMENTS
