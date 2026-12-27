---
description: "Exploit-verified security audit with Strix or the security-redteam sub-agent, plus patches"
argument-hint: "[path or local URL; default: this workspace]"
---
Use the super-dev-kit skill, Module E. Target: $ARGUMENTS (if empty: the current workspace)

1. Confirm the target is mine or I am authorised to test it. Local code and localhost only unless I say otherwise.
2. In a cloud container, if `docker info` fails and `dockerd` is installed, start it (`dockerd >/tmp/dockerd.log 2>&1 &`).
3. If `strix` is installed, a Docker daemon is running and `STRIX_LLM` / `LLM_API_KEY` are set: run
   `strix --target <target>` and read `strix_runs/`. Otherwise say why Strix cannot run.
4. Else (or as well): spawn `security-redteam`, using SpannerCG when connected.
5. Report only reproduced findings as findings, with patch and regression test; list unproven suspicions separately.
Ask before applying patches.
