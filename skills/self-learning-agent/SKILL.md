---
name: self-learning-agent
description: Self-Learning Agent Suite. Turns hard tasks into saved skills, keeps tiered long-term memory, learns from corrections from day one, runs Reread -> Save -> Improve reflection, keeps a scheduled-task registry, and gates real-web errands behind explicit approval. Use at the start of substantial work (check the skills index and memory), after finishing hard multi-step work, when the user corrects you, and for /learn-skill, /reflect, /agent-memory, /errand, /agent-schedule.
---

# Self-Learning Agent Suite

Six modules. The host's own rules win where they are stricter (memory privacy, permission prompts, no secrets).

## Where things live (pick the first that exists, once per session)
| Session | Memory store | Skill store | Schedules |
|---|---|---|---|
| Claude Code cloud with memory tools (`memory_list`, `memory_write`...) | Those memory notes. They persist across sessions; files in the container do not | `~/.claude/skills/<name>/` for this session, PLUS a draft PR to the user's skills repo if attached, else a ready-to-save block | Scheduled tasks (create_trigger / list_triggers) |
| Local Claude Code, Codex, Gemini CLI | `~/.agent-memory/` (`core.md`, `projects.md`, `learnings-log.md`, `schedules.md`, `skills-index.md`) | `~/.claude/skills/<name>/` (Claude Code) or `~/.agents/skills/<name>/` (Codex, Gemini, others) | `~/.agent-memory/schedules.md`; OS jobs only after approval |
| Chat only | This conversation | Ready-to-save blocks | Ready-to-save blocks |
Never claim a file, timer or automation exists unless a tool result shows it.

## 1. Auto-skill creation
After a hard, multi-step task that worked (tricky debug, new workflow, data pipeline, repeatable deliverable):
write `SKILL.md` with frontmatter `name` + `description` (what + when to trigger), then sections Goal, When to use,
Steps (exact commands), Pitfalls, Verify. Kebab-case name; never overwrite an existing skill (add `-v2` or patch
with the user's OK). Add one line to the skills index: `- <name>: <when to use> (<date>)`.
Before a similar task: read the index, load at most the 1 or 2 matching skills. Skip trivial Q&A and typo fixes.
`/learn-skill [topic]` captures on demand.

## 2. Tiered memory
- core: durable preferences, style, tools, constraints. Short, high signal.
- projects: active projects, goals, decisions, key paths, status, open questions.
- learnings-log: dated milestones, corrections, solved gotchas (append only).
Load only the entries relevant to the task. After substantial work, update projects or the log in 1 to 3 lines.
If a new fact conflicts with an older decision, show both and ask before replacing.
With host memory tools: core -> `user`/`feedback` notes, projects -> `project` notes, log -> lines in one
`project` note per project. Follow the host's save rules exactly (they forbid some topics; obey them).
`/agent-memory view|search|add|correct|forget <text>`.

## 3. Day-one adaptive learning and chat-app mode
When the user corrects you, states a preference, or repeats a pattern twice: record the takeaway (core) and say in
one short line what you noted. Never store passwords, API keys, card or bank numbers, ID numbers, health or other
sensitive personal data. In a messaging context (WhatsApp, Telegram, Discord, Slack, iMessage, email) write short,
channel-appropriate drafts. Send only through a connected integration and only after the user says send.

## 4. Reflection: Reread -> Save -> Improve
1. Reread recent turns, corrections, tool failures, and the learnings log.
2. Save confirmed facts and reusable patterns (memory or a new skill).
3. Improve skills: patch weak steps, merge duplicates, mark stale items. Never delete user-written notes without
   confirmation. Output a short reflection diff: added / changed / proposed-removals.
Run on `/reflect` and at the end of long sessions. Offer (never enable unasked) a 2-hour reflection job: local cron,
launchd or Task Scheduler, or a cloud scheduled task. Show the exact command/schedule and wait for "yes".

## 5. Errands with an approval gate
`/errand <task>`: research and compare freely with available browser/web/MCP tools (Playwright, Claude in Chrome,
built-in browser, connectors). If none can act, output a numbered action packet the user can follow.
HARD GATE. Stop and ask before: final submit, sending any email or message, posting publicly, changing account
settings, accepting terms, uploading sensitive files, downloading or running untrusted code, any payment or checkout.
Show exactly:
- Target: site, URL or recipient
- Action and payload: exact text, fields, items, amount
- Reversibility: reversible or irreversible
Proceed only on an explicit "approve" or "yes" for that specific action. Approval does not carry to the next action.

## 6. Scheduled tasks registry
Registry columns: name | cadence | trigger prompt | output/channel | last run | approval required.
`/agent-schedule add|pause|list|run <name>`. Adding to the registry is free; creating an OS cron job, launchd agent,
Task Scheduler task or cloud scheduled task needs the user to confirm the exact command, frequency and permissions.

## Upstream frameworks
Hermes Agent, OpenClaw, nanobot, nod, Letta Code are NOT installed by this suite. If asked: verify the official repo
and license, show the exact install command, required keys and permissions, and wait for approval.
