#!/usr/bin/env bash
# Installs Video Styles Studio, Self-Learning Agent Suite, Film Director and Super Dev Kit for Claude Code, Codex and Gemini CLI.
# Safe to re-run. Never overwrites a file it did not create; appends marked pointer sections only once.
set -u
SRC="$(cd "$(dirname "$0")" && pwd)"
SIG="agent-skills-bundle"
say(){ printf '%s\n' "$*"; }
put_dir(){ # $1 src dir, $2 dest dir
  if [ -d "$2" ] && [ ! -f "$2/.$SIG" ]; then say "  SKIP $2 (exists, not ours)"; return; fi
  mkdir -p "$2" && cp -R "$1/." "$2/" && touch "$2/.$SIG" && say "  ok   $2"; }
put_file(){ # $1 src, $2 dest
  if [ -f "$2" ] && ! cmp -s "$1" "$2" && ! grep -q -E 'video-styles skill|self-learning-agent skill|film-director skill|super-dev-kit' "$2"; then say "  SKIP $2 (exists, not ours)"; return; fi
  mkdir -p "$(dirname "$2")" && cp "$1" "$2" && say "  ok   $2"; }
pointer(){ # $1 file
  mkdir -p "$(dirname "$1")"; touch "$1"
  if grep -q "BEGIN $SIG" "$1"; then # refresh our own block only
    awk -v b="<!-- BEGIN $SIG -->" -v e="<!-- END $SIG -->" '$0==b{skip=1} !skip{print} $0==e{skip=0}' "$1" > "$1.tmp" && mv "$1.tmp" "$1"
    sed -i -e :a -e '/^\n*$/{$d;N;ba' -e '}' "$1"; fi
  cat >> "$1" <<'PTR'

<!-- BEGIN agent-skills-bundle -->
## Video Styles Studio and Self-Learning Agent Suite
- Video: `/ui-depth-reveal` `/swiss-grid` `/apple-keynote` `/podcast-split` `/news-broadcast` `/cinematic-trailer`
  `/whiteboard-explainer` `/glitch-hud` `/retro-vhs`, or "use style <name>"; `/new-video-style` for new looks.
  Load the `video-styles` skill and only the requested `styles/<name>.md`. Never modify source videos; output to `renders/`.
- Learning: follow the `self-learning-agent` skill. Check its skills index before similar work, capture hard-won
  workflows as skills, record corrections, `/reflect` after long sessions, approval gate before any irreversible web
  action, no OS or cloud schedules without explicit approval. Commands: `/learn-skill` `/reflect` `/agent-memory`
  `/errand` `/agent-schedule`.
- Product launch videos: the `video-shotcraft` skill (Remotion, real page captures, shot cards, Ink Press template).
  Gallery: https://vincentwei1021.github.io/video-shotcraft/library.html . Put final renders in `renders/`.
  Never publish to social platforms unless asked; dry-run first.
- Film director (Wan 2.2): `/direct <idea>` or "make a video of ...". Follow the `film-director` skill: cinematic
  prompt, documented settings, render with generate_video.py on a GPU (Higgsfield L40S box, Wan in /workspace),
  ffprobe the MP4, give path + seed + 2 to 3 tweaks. Confirm before renting a GPU or any heavy render.
<!-- END agent-skills-bundle -->
PTR
  say "  ok   $1 (pointer written)"; }
devkit(){ # $1 file: one SUPER_DEV_KIT block; drop the older WEB_DESIGN_KIT block
  mkdir -p "$(dirname "$1")"; touch "$1"
  for m in WEB_DESIGN_KIT SUPER_DEV_KIT; do
    if grep -q "BEGIN: $m -->" "$1"; then
      awk -v b="<!-- BEGIN: $m -->" -v e="<!-- END: $m -->" '$0==b{skip=1} !skip{print} $0==e{skip=0}' "$1" > "$1.tmp" && mv "$1.tmp" "$1"
      sed -i -e :a -e '/^\n*$/{$d;N;ba' -e '}' "$1"; say "  removed old $m block"; fi
  done
  { printf '\n'; cat "$SRC/skills/super-dev-kit/CLAUDE_BLOCK.md"; } >> "$1"
  say "  ok   $1 (SUPER_DEV_KIT block)"; }
say "Skills"
for s in "$SRC"/skills/*/; do n=$(basename "$s"); put_dir "$s" "$HOME/.claude/skills/$n"; put_dir "$s" "$HOME/.agents/skills/$n"; done
say "Claude Code commands"
for f in "$SRC"/commands/*.md; do put_file "$f" "$HOME/.claude/commands/$(basename "$f")"; done
say "Claude Code sub-agents"
for f in "$SRC"/agents/*.md; do [ -e "$f" ] && put_file "$f" "$HOME/.claude/agents/$(basename "$f")"; done
say "Memory folder (local agents)"
mkdir -p "$HOME/.agent-memory"
for f in core projects learnings-log schedules skills-index; do
  p="$HOME/.agent-memory/$f.md"
  if [ -e "$p" ]; then say "  keep $p"; else
    case $f in
      schedules) printf '# Scheduled tasks\n\n| name | cadence | trigger prompt | output/channel | last run | approval required |\n|---|---|---|---|---|---|\n' > "$p";;
      skills-index) printf '# Skills index\n\n- video-styles: restyle a clip into a motion-graphics look\n- self-learning-agent: memory, reflection, errands, schedules\n' > "$p";;
      *) printf '# %s\n\n' "$f" > "$p";;
    esac; say "  new  $p"; fi
done
say "Pointers"
pointer "$HOME/.claude/CLAUDE.md"
pointer "$HOME/.codex/AGENTS.md"
pointer "$HOME/.gemini/GEMINI.md"
devkit "$HOME/.claude/CLAUDE.md"
say "Done."
