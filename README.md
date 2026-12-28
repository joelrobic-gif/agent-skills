# agent-skills

Two skill packs for Claude Code, Codex and Gemini CLI, plus slash commands for Claude Code.

| Pack | What it does | Commands |
|---|---|---|
| `skills/video-styles` | Restyles a clip into a motion-graphics look with HTML overlays rendered by headless Chromium and composited by FFmpeg. Source videos are never modified. | `/ui-depth-reveal` `/swiss-grid` `/apple-keynote` `/podcast-split` `/news-broadcast` `/cinematic-trailer` `/whiteboard-explainer` `/glitch-hud` `/retro-vhs` `/new-video-style` |
| `skills/super-dev-kit` + `agents/` | Super Dev Kit: plan-first habits, SpannerCG code graph, Elephant-Goldfish planning, Web Design Kit, Strix/red-team audits, Agent Reach, CLI-Anything, Claude Code Setup, FreeLLMAPI. Sub-agents `goldfish-reviewer`, `security-redteam`. | `/super-build` `/egm-plan` `/rethink` `/skillify` `/index-graph` `/design-site` `/audit-app` `/connect-app` `/super-plugins` |
| `skills/film-director` | Wan 2.2 film director: turns a plain-English idea into a cinematic prompt, renders it with `generate_video.py` on a 24 GB+ GPU (or a rented Higgsfield L40S) and checks the MP4. | `/direct` |
| `skills/self-learning-agent` | Saves hard-won workflows as skills, keeps tiered memory, reflects (Reread, Save, Improve), keeps a schedule registry, and puts an approval gate in front of irreversible web actions. | `/learn-skill` `/reflect` `/agent-memory` `/errand` `/agent-schedule` |

`/agent-memory` and `/agent-schedule` carry the `agent-` prefix because Claude Code already has built-in `/memory`
and `/schedule` commands.

## Install

```bash
git clone --depth 1 https://github.com/<owner>/agent-skills.git ~/tools/agent-skills && bash ~/tools/agent-skills/install.sh
```

The installer copies the skills to `~/.claude/skills` and `~/.agents/skills`, the commands to `~/.claude/commands`,
creates `~/.agent-memory/` files only if missing, and writes one marked pointer block into `~/.claude/CLAUDE.md`,
`~/.codex/AGENTS.md` and `~/.gemini/GEMINI.md`. It never overwrites a file it did not create. Re-running it updates
its own files.

It also installs the command-line tools the Obsidian skills need (`obsidian-headless`, `knap`, `defuddle`) when npm is
available, and replaces a linked skill in `~/.claude/skills` with a copy when its scripts do not run through a link.
Run it after the other skills are installed.

## Guard for instruction files

`hooks/protect-md.mjs` is a Claude Code hook, registered in `~/.claude/settings.json`. It blocks a Write, Bash or
PowerShell call that would replace, move or delete an existing `CLAUDE.md`, `CLAUDE.local.md`, `AGENTS.md`, `GEMINI.md`,
`SKILL.md` or `README.md`, including from inside a shell script being run. Appending and the Edit tool still work. It does
not see writes made by Python, Node or other programs, or deletion of a whole folder, and it does not cover Codex or
Gemini CLI. To turn it off, remove the `protect-md.mjs` entry from `~/.claude/settings.json`.

Test: `node --test tests/protect-md.test.mjs`

## Nightly skills

A scheduled Claude session looks for new public skills each night. `nightly/intake.mjs` decides what may be added without a
person: text-only skills with an open license, from a known vendor or a repo with 500+ stars that is 60+ days old, with no
commands, downloads, keys, spending, hidden text or attempts to change an agent's instructions. Anything else is held
for the owner or rejected. At most 2 a night and 25 in total, because Codex drops skills off the end of a long list.
The checks are patterns, not proof, so the session also reads every file before installing.

Each added skill keeps its license and a `.source.json` with the repo and exact commit. Already evaluated repos are in
`nightly/seen.json`. New cloud sessions get the skills when `install.sh` runs.

```bash
node nightly/intake.mjs status          # what was added, from where
node nightly/intake.mjs remove NAME     # undo one, then commit
node --test tests/intake.test.mjs
```

## Requirements for rendering

FFmpeg, Node.js with Playwright and Chromium. Optional: `rembg` (`uv tool install "rembg[cpu,cli]"`) to put text
behind the speaker in `/ui-depth-reveal`. Run `skills/video-styles/scripts/detect.sh` to see what is present.
