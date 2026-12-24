---
description: "Status check and safe install guide for the Super Dev Kit's 6 external tools"
argument-hint: "[tool name to focus on]"
---
Use the super-dev-kit skill. Focus: $ARGUMENTS (if empty: all tools)

1. Check status on this machine: `claude plugin list` (claude-code-setup, cli-anything, spannercg), configured MCP
   servers (`claude mcp list`), and `command -v strix agent-reach freellmapi docker`.
2. Print a table: tool, installed (version), usable now (and what is missing: Docker, keys, backend, login).
3. For anything missing, show the exact command from ~/.claude/skills/super-dev-kit/PLUGINS_SETUP.md, its source repo
   and what it can access, and ask before running it. Read any `curl | bash` installer before running it.
4. Ask before adding marketplaces, installing packages, or editing `~/.claude/settings.json`, `~/.claude.json` or `.mcp.json`.
5. Optional: offer to read notes from https://github.com/shanraisshan/claude-code-best-practice (reference only).
6. Update the status table in PLUGINS_SETUP.md with what you found.
