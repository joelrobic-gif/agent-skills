---
description: "Video style: Pitch-black stage, small 'Introducing' kicker, big gradient title, speaker in a centred rounded card"
argument-hint: "<video-path> [--aspect 9:16|16:9|1:1] [--headline \"...\"] [--subtext \"...\"] [--speaker \"...\"] [--brand-color \"#hex\"] [--accent \"#hex\"] [--captions] [--preview]"
---
Use the video-styles skill (~/.claude/skills/video-styles/SKILL.md). Style: **apple-keynote**.
Read only `styles/apple-keynote.md` from that skill (plus SKILL.md for the shared pipeline). Run `scripts/detect.sh` first.
Never modify the source video. Output to `renders/<clip-name>-apple-keynote-<YYYYMMDD>.mp4`.
If the style is not locked yet and `--preview` was not passed, offer a 3-second preview first.

Arguments: $ARGUMENTS
