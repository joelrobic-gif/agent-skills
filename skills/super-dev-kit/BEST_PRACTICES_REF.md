# Super Dev Kit: best-practice reference

Extended notes behind Module A. Community source for these habits:
https://github.com/shanraisshan/claude-code-best-practice (unofficial, MIT). Read it as reference only; inspect any
hook or shell script line by line before adopting it.

## Planning
- Plan Mode for anything touching more than one file, a public interface, a schema, auth, or money.
- Every phase in a plan ends in a gate: the test, command or check that proves the phase works.
- Ambiguous requirement: ask 2 to 4 structured questions (options + a recommended default) rather than guessing.
- For EGM, the Goldfish prompt must stand alone: goal, interfaces, plan. No "as discussed".

## Elegance reset prompts
- "Knowing everything you know now, scrap this and implement the elegant solution."
- "What would the minimal, idiomatic version of this look like in this codebase?"
- "Which of these lines exist only to patch a symptom?"
Compare the new design against the current diff: lines, moving parts, failure modes, test surface.

## Context hygiene
- ~40% context is a rule of thumb, not a hard limit. Suggest `/compact` with a focus hint, or `/clear` between
  unrelated tasks.
- Long CLAUDE.md files lose attention: wrap domain rules in `<important if="...">` blocks and move detail to
  `.claude/rules/*.md` or skills.
- Deterministic behaviour belongs in `settings.json` (permissions, env, hooks, attribution, model), not prose.

## Verification
- Proof types, strongest first: automated tests that fail before and pass after; a runtime check (curl, a
  screenshot, a log line); a diff review against `main`; a reasoned argument (weakest, say so).
- "Prove to me this works" means show the command and its output, not describe it.
- "Grill me on these changes": list the 5 riskiest assumptions in the diff and how each was checked.

## Skillify
- Trigger: the same multi-step workflow or prompt shape appears twice in a session or daily across sessions.
- A skill needs: a name, a description with the main use cases first (under 1,536 characters), a body under 500
  lines, and detail in sibling files.
- New skills or commands may not appear until a new session starts.

## Security habits
- Only scan or attack systems the user owns or is authorised to test.
- Every finding needs a reproduction; unproven suspicions are labelled as such.
- Patches come with a regression test.
