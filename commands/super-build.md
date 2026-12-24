---
description: "Super Dev Kit full pipeline: plan, impact check, goldfish teardown, build, security audit, verify"
argument-hint: "<feature, app or change to build>"
---
Use the super-dev-kit skill (~/.claude/skills/super-dev-kit/SKILL.md). Task: $ARGUMENTS

1. Plan Mode (Module A). If requirements are ambiguous, ask a few structured questions first.
2. SpannerCG impact check if connected (Module B); otherwise targeted search.
3. Elephant plan with phases and test gates (Module C).
4. Spawn `goldfish-reviewer` with only the goal, interfaces and plan; fix every valid critique.
5. Implement phase by phase. Frontend work: apply the Web Design Kit (Module D). App with no MCP connector: Module H.
6. Security: Strix if installed and Docker is running, else the `security-redteam` sub-agent; apply proven patches.
7. Verify: run the gates, show command output, diff against main. Then report context use and suggest `/compact` if high.
