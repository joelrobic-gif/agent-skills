---
description: "Bridge an app or service with no MCP connector using CLI-Anything (or a minimal CLI wrapper)"
argument-hint: "<app or service>"
---
Use the super-dev-kit skill, Module H. App: $ARGUMENTS

1. Check whether a built-in or configured MCP connector already covers it. If yes, use that and stop.
2. Check `claude plugin list` for `cli-anything`. Installed: run or guide `/cli-anything <app>` to generate the harness.
3. Not installed: show `/plugin marketplace add HKUDS/CLI-Anything` and `/plugin install cli-anything`, and ask before running.
4. Fallback: draft a minimal, documented local CLI wrapper.
5. List every generated command that is destructive or authenticated (posts, submits, deletes, logins, browser
   automation) and get my OK before running any of them. Tokens and cookies stay in env vars or gitignored config.
