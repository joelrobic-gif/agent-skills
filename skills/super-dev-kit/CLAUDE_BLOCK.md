<!-- BEGIN: SUPER_DEV_KIT -->
## Super Dev Kit Standard
Load and apply `~/.claude/skills/super-dev-kit/SKILL.md` across local sessions. Put deterministic settings (permissions, attribution, env) in `settings.json` instead of adding prose rules here.

<important if="starting a non-trivial feature, bug fix, or refactor">
Start in Plan Mode (or draft a gated plan with test criteria) before editing files. Use `SpannerCG` MCP first when connected to inspect dependencies and blast radius, then critique the Elephant plan with the zero-context `goldfish-reviewer` sub-agent before writing production code.
</important>

<important if="a first fix feels hacky, brittle, or conversation context is getting large">
Prefer the Elegance Reset ("knowing everything you know now, scrap this and implement the elegant solution", or `/rethink`) over piling on patches. Watch context size and suggest `/compact` or `/clear` around ~40% usage or between unrelated tasks. Require real verification (tests/diffs) before marking complex work complete.
</important>

<important if="building or redesigning a website, landing page, or web app UI">
Apply the 7-resource Web Design Kit (Fontshare typography, Realtime Colors-style contrast tokens, GPU-friendly animated hero shaders, and modular high-craft layouts).
</important>

<important if="needing to interact with an app or service that lacks an MCP connector">
Check `/connect-app` and prefer `CLI-Anything` (`cli-anything` plugin) when installed to generate reusable agent-native CLI commands. Review generated commands before running authenticated or destructive actions, and keep session tokens/cookies out of repository files.
</important>

<important if="building or modifying web apps, APIs, auth/data flows, or custom CLI wrappers">
Verify with `Strix` (if installed) or the `security-redteam` sub-agent using exploit-backed PoCs and patches. Keep API keys, `FreeLLMAPI` credentials, app cookies/tokens, and private team MCP URLs/tokens strictly out of repository files.
</important>

<important if="repeating the same workflow or prompt pattern more than once">
Offer to extract it into a reusable skill (`SKILL.md`) or slash command using `/skillify`.
</important>
<!-- END: SUPER_DEV_KIT -->
