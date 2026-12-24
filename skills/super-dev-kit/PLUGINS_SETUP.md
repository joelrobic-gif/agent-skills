# Super Dev Kit: external tools

Commands below are copied from each project's own README or install doc (checked 2026-12-24). Re-check the repo
before installing on a new machine; `/super-plugins` re-runs the status check.

## Status check (any machine)
```bash
claude plugin list | grep -E 'claude-code-setup|cli-anything|spannercg'
command -v strix agent-reach freellmapi docker
strix --version; agent-reach doctor --text; freellmapi --help | head -3
```

## Last verified install (cloud session, 2026-12-24)
| Tool | Source (verified) | Installed with | Version | Usable now? |
|---|---|---|---|---|
| Claude Code Setup | Anthropic official directory, plugin `claude-code-setup` | `claude plugin install claude-code-setup@anthropic-plugin-directory` | 1.0.1 | Yes: skill `claude-automation-recommender` |
| CLI-Anything | github.com/HKUDS/CLI-Anything (Apache-2.0) | `claude plugin marketplace add HKUDS/CLI-Anything` then `claude plugin install cli-anything@cli-anything` | plugin | Yes: `/cli-anything <app>`; no hooks, no MCP server |
| SpannerCG | github.com/cloudspannerecosystem/spannercg (MIT) | `claude plugin marketplace add cloudspannerecosystem/spannercg` then `claude plugin install spannercg@spannercg` | 0.1.19 | Installed, NOT connected: needs a Spanner backend (below) |
| Strix | github.com/usestrix/strix (Apache-2.0) | `uv tool install strix-agent` (README's documented uv route) | 1.8.1 | Installed; scans need a running Docker daemon + `STRIX_LLM` + `LLM_API_KEY` |
| Agent Reach | github.com/Panniantong/Agent-Reach (MIT) | `uv tool install https://github.com/Panniantong/Agent-Reach/releases/latest/download/agent-reach.zip` | 1.6.3 | Yes for public web; logins per channel are yours (`agent-reach login <channel>`) |
| FreeLLMAPI | github.com/tashfeenahmed/freellmapi (MIT), npm `freellmapi` | `npm i -g freellmapi@0.10.0` (client CLI only) | 0.10.0 | Client only: the router server needs Docker or the Windows desktop app |

Do NOT install `agent-reach` from PyPI: the README says that package belongs to an unrelated developer.

## What still needs you
1. **SpannerCG backend.** Choose one:
   - Shared team instance (Google Cloud): `npx -y @google-cloud/spannercg connect --project <PROJECT_ID> --instance <INSTANCE_ID>`,
     then `npx -y @google-cloud/spannercg repos`. Needs Google Cloud credentials.
   - Local single machine: `npx -y @google-cloud/spannercg setup --backend omni` (runs Spanner Omni in Docker).
   - Then in Claude Code: `/spannercg:spannercg-setup`, and check that `spannercg_explore` appears.
   Keep project and instance IDs and credentials in user-level config, not in repos.
2. **Strix.** On a machine with Docker running: `export STRIX_LLM="<provider>/<model>"` and `export LLM_API_KEY=...`
   in your shell profile (not a repo), then `strix --target ./app`. Official one-line installer for a new machine:
   `curl -sSL https://strix.ai/install | bash` (read it first), or `uv tool install strix-agent`.
3. **FreeLLMAPI server.** Windows: the signed desktop app from the Microsoft Store
   (https://apps.microsoft.com/detail/9PBN6G8K2B7F). Linux/macOS with Docker: `curl -fsSL https://freellmapi.co/install.sh | bash`
   (read it first: https://freellmapi.co/install.sh). Add your free provider keys in its dashboard
   (http://localhost:3001). Optional MCP: `claude mcp add --scope user freellmapi -- npx -y freellmapi mcp`.
   Do not point Claude Code at it (`freellmapi setup-claude`) unless you want Claude Code to stop using Anthropic models.
4. **Agent Reach logins.** `agent-reach doctor --text` shows which channels need a login; `agent-reach login <channel>`
   opens a browser window for you. Cookies stay in Agent Reach's own local store.

## Reference repo (read-only)
https://github.com/shanraisshan/claude-code-best-practice: unofficial community collection, MIT. Read notes on
request; inspect any hook or script line by line before adopting it. Not cloned by default.
