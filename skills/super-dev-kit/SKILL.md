---
name: super-dev-kit
description: End-to-end engineering, web design, security, code-graph, app-bridging, and workflow super-skill combining Claude Code best-practice habits (Plan Mode, elegance reset, ~40% context hygiene, verification loops), SpannerCG MCP code-graph navigation, Elephant-Goldfish (EGM) planning, a 7-resource Web Design Kit (Scrolltide, Realtime Colors, Godly, Fontshare), Strix-style exploit-driven security auditing, Agent Reach research, CLI-Anything agent-native app CLI generation, Claude Code Setup bootstrapping, and FreeLLMAPI failover awareness. Use for building apps, websites, dashboards, refactors, debugging, security reviews, codebase exploration, connecting apps without MCPs, and repo setup.
---

# Super Dev Kit

Eight modules. Load only the ones the task needs. Extended tips: `BEST_PRACTICES_REF.md`.
Tool status and install steps: `PLUGINS_SETUP.md` (or run `/super-plugins`).

Commands: `/super-build` (full pipeline), `/egm-plan`, `/rethink`, `/skillify`, `/index-graph`, `/design-site`,
`/audit-app`, `/connect-app`, `/super-plugins`. Sub-agents: `goldfish-reviewer`, `security-redteam`.

## Module A: Claude Code best-practice discipline
- **Plan first.** For non-trivial changes, use Plan Mode or write a phase-wise plan with a test gate per phase before
  editing any file. If requirements are ambiguous, ask a few structured clarifying questions first.
- **Elegance reset.** When a fix feels hacky, brittle or over-complex, stop patching symptoms. Ask: "knowing
  everything you know now, scrap this and implement the elegant solution." (`/rethink`)
- **Context hygiene.** Around ~40% context use (rule of thumb), or before an unrelated task, suggest `/compact` or
  `/clear`. Deterministic rules (permissions, attribution, env vars, model/effort) belong in `settings.json`, not
  CLAUDE.md prose; split large instruction sets into `.claude/rules/`.
- **Verification loops.** Never trust self-reports. Define proof up front (tests, a diff against `main`, a runtime
  check) and run "prove to me this works" / "grill me on these changes" before calling complex work done.
- **Skillify repeats.** When a workflow or prompt pattern repeats (more than once a day, or twice in a session),
  offer to turn it into a skill or slash command with `/skillify`.

## Module B: Code-graph navigation and impact analysis (SpannerCG)
- Before broad grep/glob in an unfamiliar or multi-file codebase, check whether the SpannerCG MCP server is
  connected (`spannercg_explore` and related tools) and whether this repo is indexed.
- If it is: query it first for symbols, callers, dependencies and the blast radius of the planned edit.
- If not: fall back to targeted native search (Grep/Glob/Read) and mention `/index-graph` for large repos.
- Local per-machine setup and shared team instances both work. Keep project IDs that are private, server URLs and
  tokens in user-level MCP config or env vars, never in committed repo files.

## Module C: Elephant-Goldfish Model (EGM), default for non-trivial code
1. **Elephant (full context):** Plan Mode + the SpannerCG impact slice (if available) + key source files. Write the
   full design: architecture, data flow, affected callers, edge cases, failure modes, test gates, exact files to
   create or modify.
2. **Goldfish (zero context):** spawn the `goldfish-reviewer` sub-agent with NO conversation history. Pass only the
   user goal, the relevant interfaces/schemas/graph snippets, and the Elephant plan. It attacks assumptions, missed
   callers, hidden coupling, races, security gaps and bloat.
3. **Resolve:** address every valid critique in the plan before writing production code. Say which critiques you
   rejected and why.

## Module D: Web Design Kit (7 resources)
- **Direction:** editorial craft from https://godly.website ; interactive layout patterns from https://scrolltide.co
  (600+ 3D/animated website prompts). No generic boilerplate UI.
- **Color:** an accessible token set (background, text, primary, secondary, accent) in the style of
  https://www.realtimecolors.com . Check text/background contrast (WCAG AA: 4.5:1 body, 3:1 large text).
- **Type:** expressive free fonts from https://www.fontshare.com via the CSS API,
  `https://api.fontshare.com/v2/css?f[]=<font-slug>@<weights>&display=swap`. Pair one display face with one text face.
- **Alive hero:** lightweight, GPU-friendly motion (CSS mesh gradient, Canvas, or WebGL/GLSL inspired by
  https://scrolltide.co/shaders). Honour `prefers-reduced-motion`, pause off-screen, cap DPR, keep a static fallback.
- **Sections and app UI:** cohesive site sections inspired by https://scrolltide.co/components ; dense, scannable
  dashboard layouts inspired by https://scrolltide.co/ui .
- If the user pastes a link or prompt from one of these sites and web access works, fetch and adapt it. Otherwise
  apply the system natively in the project's stack.

## Module E: Adversarial security audit (Strix + native red team)
- After building or significantly changing an app, API, or auth/data flow, run Strix if it is installed and usable:
  `strix --target <path-or-url>` (needs a running Docker daemon plus `STRIX_LLM` and `LLM_API_KEY` env vars; results
  go to `strix_runs/`). Only scan targets the user owns or is authorised to test.
- If Strix is missing or cannot run (no Docker, no key), spawn the `security-redteam` sub-agent. It traces entry
  points to sinks (with SpannerCG when connected), proves each real issue with a safe local reproduction test, and
  supplies the patch.

## Module F: Web scraping and external research (Agent Reach)
- When the task is mainly reading or searching live web content (X, Reddit, YouTube, GitHub, LinkedIn, Instagram...),
  check for Agent Reach first: `agent-reach doctor` lists channels; `agent-reach read <url>`,
  `agent-reach <channel> <action> [args]` (JSON output).
- Logins are the user's job (`agent-reach login <channel>`). Never log in for them or store their cookies in a repo.
- If Agent Reach is unavailable, use built-in web search/fetch tools and mention `/super-plugins`.

## Module G: Repo bootstrap and model failover (Claude Code Setup, FreeLLMAPI)
- Entering an unconfigured repo: use the Claude Code Setup plugin's `claude-automation-recommender` skill if
  installed; otherwise audit the repo yourself and suggest project hooks, skills, MCP servers and sub-agents.
  Suggest only; do not write hooks or settings without approval.
- FreeLLMAPI is an OpenAI-compatible router over free providers (`http://localhost:3001/v1` when self-hosted).
  Its unified key, dashboard token and provider keys live only in user-level env vars
  (`FREELLMAPI_URL`, `FREELLMAPI_API_KEY`, `FREELLMAPI_DASHBOARD_TOKEN`) or gitignored local config. Never route
  Claude Code itself through it without the user asking.

## Module H: Agent-native app bridging (CLI-Anything)
- When a task needs control of a desktop, browser or web app with no MCP connector, first check whether a
  configured connector already covers it. If not, check for the `cli-anything` plugin and prefer
  `/cli-anything <app>` to generate a reusable CLI harness (also `/list`, `/refine`, `/test`, `/validate` from the
  plugin) over fragile one-off glue scripts.
- Not installed: suggest `/connect-app` or `/super-plugins`, or draft a minimal documented local CLI wrapper.
- Guardrail: review generated commands before any destructive or authenticated action (form submits, posts,
  deletions, browser automation). Session tokens, cookies and app credentials stay in user-level env vars or
  gitignored local config.

## Secrets rule (all modules)
API keys, FreeLLMAPI credentials, app cookies/tokens and private team MCP URLs/tokens never go into repository files,
`.claude/` folders that get committed, memory notes, or chat output.
