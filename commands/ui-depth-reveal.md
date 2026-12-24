---
description: "Video style: Dark moody studio, giant white keyword behind the speaker, frosted-glass UI cards around them"
argument-hint: "<video-path> [--aspect 9:16|16:9|1:1] [--headline \"...\"] [--subtext \"...\"] [--speaker \"...\"] [--brand-color \"#hex\"] [--accent \"#hex\"] [--captions] [--preview]"
---
Use the video-styles skill (~/.claude/skills/video-styles/SKILL.md). Style: **ui-depth-reveal**.
Read only `styles/ui-depth-reveal.md` from that skill (plus SKILL.md for the shared pipeline). Run `scripts/detect.sh` first.
Never modify the source video. Output to `renders/<clip-name>-ui-depth-reveal-<YYYYMMDD>.mp4`.
If the style is not locked yet and `--preview` was not passed, offer a 3-second preview first.

Arguments: $ARGUMENTS
