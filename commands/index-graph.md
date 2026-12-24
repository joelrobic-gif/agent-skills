---
description: "Check, connect or refresh the SpannerCG code graph for this repository"
argument-hint: "[shared | local]"
---
Use the super-dev-kit skill, Module B. Mode hint: $ARGUMENTS (if empty: ask me)

1. Check whether the SpannerCG MCP tools (e.g. `spannercg_explore`) are available in this session, and whether the
   `spannercg` plugin is installed (`claude plugin list`).
2. Connected: run `npx -y @google-cloud/spannercg repos` and report whether this repo is indexed and how to query it.
   Indexing (`setup`, `census`, `index`, `sync`) creates or changes cloud data: ask before running any of them.
3. Not connected: follow ~/.claude/skills/super-dev-kit/PLUGINS_SETUP.md. Shared instance needs my Google Cloud
   project and instance IDs (ask me; never guess). Local needs Docker for Spanner Omni. Then `/spannercg:spannercg-setup`.
4. Never write project IDs, URLs or credentials into repo files.
