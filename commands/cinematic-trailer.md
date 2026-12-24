---
description: "Video style: Letterboxed widescreen movie-trailer frame, teal/orange filmic grade, serif title, COMING SOON in the bar"
argument-hint: "<video-path> [--aspect 9:16|16:9|1:1] [--headline \"...\"] [--subtext \"...\"] [--speaker \"...\"] [--brand-color \"#hex\"] [--accent \"#hex\"] [--captions] [--preview]"
---
Use the video-styles skill (~/.claude/skills/video-styles/SKILL.md). Style: **cinematic-trailer**.
Read only `styles/cinematic-trailer.md` from that skill (plus SKILL.md for the shared pipeline). Run `scripts/detect.sh` first.
Never modify the source video. Output to `renders/<clip-name>-cinematic-trailer-<YYYYMMDD>.mp4`.
If the style is not locked yet and `--preview` was not passed, offer a 3-second preview first.

Arguments: $ARGUMENTS
