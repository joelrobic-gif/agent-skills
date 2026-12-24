---
description: "Elegance reset: scrap the hacky fix and design the clean, minimal, idiomatic solution"
argument-hint: "[what to rethink; default: the current uncommitted diff or last fix]"
---
Use the super-dev-kit skill, Module A (elegance reset). Target: $ARGUMENTS (if empty: the current uncommitted diff or the last fix)

1. Read the target (`git diff` if no argument). State in 2 lines what it is trying to do.
2. "Knowing everything you know now, scrap this and design the cleaner, minimal, idiomatic solution."
3. Compare current vs new: lines, moving parts, failure modes, test surface, fit with codebase conventions.
4. Grill the assumptions behind both versions. List the riskiest 3.
5. Recommend one. Ask before replacing the existing code.
