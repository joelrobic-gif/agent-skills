---
description: "Turn a repeated workflow into a reusable skill or slash command"
argument-hint: "[workflow to capture; default: the repeated pattern in this session]"
---
Use the super-dev-kit skill, Module A (skillify). Workflow: $ARGUMENTS (if empty: the most repeated workflow or prompt pattern in this session)

1. Describe the workflow in 3 to 6 steps and confirm the name with me.
2. Pick the form: a skill (`~/.claude/skills/<name>/SKILL.md`) for knowledge plus procedure, or a slash command
   (`~/.claude/commands/<name>.md`) for a fixed prompt.
3. Skill rules: valid YAML frontmatter (`name`, `description` with the main use cases first, under 1,536 characters),
   body under 500 lines, extra detail in sibling files. No secrets.
4. Never overwrite an existing skill or command with the same name; propose a new name instead.
5. Validate the frontmatter, then tell me it may need a new session to appear (or `/reload-skills` if this Claude
   Code version has it). Offer a copy in this repo's `.claude/` folder if we are in a git repo.
