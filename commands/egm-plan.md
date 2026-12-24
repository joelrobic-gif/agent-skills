---
description: "Elephant-Goldfish plan: full-context design, zero-context critique, revised gated plan (no code edits)"
argument-hint: "<feature, fix or refactor to plan>"
---
Use the super-dev-kit skill, Modules A, B and C. Task: $ARGUMENTS

1. Plan Mode. Ask clarifying questions if the goal is ambiguous.
2. SpannerCG dependency and blast-radius check if connected; otherwise targeted search.
3. Elephant plan: architecture, data flow, affected callers, edge cases, failure modes, test gates, exact files.
4. Spawn `goldfish-reviewer` with NO history: pass only the goal, relevant interfaces/schemas/graph snippets, the plan.
5. Present the revised gated plan with each critique marked fixed or rejected (with reason).
Stop before editing code unless told to proceed.
