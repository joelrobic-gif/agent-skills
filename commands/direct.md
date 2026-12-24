---
description: "Film Director: turn a plain-English video idea into a Wan 2.2 clip"
argument-hint: "<your video idea> [9:16] [3s] [seed 123] [image path]"
---
Use the film-director skill (~/.claude/skills/film-director/SKILL.md).
1. Expand the idea into a cinematic Wan 2.2 prompt (subject, action, setting, camera, lighting, mood, style) and show it.
2. Pick documented settings (ti2v-5B, 1280*704 or 704*1280, frames 4n+1, seed) and say what you picked.
3. Confirm before renting a GPU box or any heavy render (over 5 s, several clips, A14B).
4. Run generate_video.py, verify the MP4 with ffprobe, give the exact path, seed, time and credits, and 2 to 3 tweaks.

Idea: $ARGUMENTS
