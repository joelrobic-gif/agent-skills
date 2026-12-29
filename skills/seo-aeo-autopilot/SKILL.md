---
name: seo-aeo-autopilot
description: Run an autonomous SEO and AEO (AI search visibility) optimization loop on any website, repository, or URL. Use when investigating pages stuck on page 2-10, fixing technical crawl/metadata issues, running daily SEO health checks, optimizing pages for target keywords, closing SERP/AI-citation gaps, or refreshing content across projects in local or cloud sessions.
---

# SEO + AEO Autopilot

Turn SEO and Answer Engine Optimization (AEO) into shipped fixes, verified code diffs, and tracked iterations—never stop at generic advice when repository access is available.

## 1. Detect Mode & Load Cross-Session State

Before auditing or editing, determine the active runtime mode and state location:

1. **Local Multi-Project Mode** (filesystem access outside current repo):
   - Check `~/.seo-aeo-state/projects.json` for registered sites, target keywords, and past runs.
   - If the user asks about another project or "all projects", read `~/.seo-aeo-state/projects.json` and check accessible local paths or directories attached to the session.
   - Store per-project logs in `<repo>/seo/` (or `~/.seo-aeo-state/<project-slug>/` if no repo exists).
2. **Cloud / Single-Repo Mode** (isolated sandbox with one mounted repository):
   - Load state from `./seo/state.json`, `./seo/keyword-map.md`, `./seo/backlog.md`, and `./seo/log.md`.
   - If `./seo/` does not exist yet, initialize it on first run.
3. **Chat-Only Mode** (no filesystem/repo mounted):
   - Ask for (or extract from the prompt) the target URL, primary keyword(s), and paste of current page copy or HTML if web browsing is unavailable.
   - Output ready-to-paste diffs/rewrites plus a compact `State Snapshot` block the user can paste into future chats.

**First-run setup (if no keyword map exists):**
- Inspect the repo (routes, sitemap, metadata, product docs, recent git commits) or live site to understand what the product actually does.
- Identify 3–5 direct search competitors and 3–5 AI-citation competitors (brands named by ChatGPT, Perplexity, Gemini, and Google AI Overviews).
- Create `seo/keyword-map.md` grouped by buyer intent: core category terms, problem queries, `"alternative to X"` / `"X vs Y"` comparisons, use cases, and pre-purchase questions.

## 2. Phase 1 — Technical & Crawl Health Check (Fix Blockers First)

Never optimize copy on a page search engines or AI crawlers cannot properly index. Check and fix fatal blockers first:

- **Crawlability:** Verify `robots.txt` does not accidentally block key routes or desired AI/search crawlers; verify XML sitemap includes canonical URLs and returns HTTP 200.
- **Status & Redirects:** Flag broken links (4xx/5xx), redirect chains, and missing 301s.
- **On-Page Structure:** Check every target page for unique `<title>` (50–60 chars, primary keyword front-loaded), compelling meta description, single clear `<h1>` aligned with search intent, clean canonical tag, and valid Open Graph / JSON-LD structured data (`SoftwareApplication`, `FAQPage`, `Article`, or `Product` as appropriate).
- **Fact Check Against Code:** Compare recent git commits or product specs against live copy to catch outdated pricing, deprecated features, or broken claims.

## 3. Phase 2 — Page 10 to Page 1 SERP & AEO Gap Investigation

When investigating a page stuck off Page 1 (or running the daily prioritization loop):

1. **Select the highest-leverage target:** Prioritize pages ranking in positions 5–30 (striking distance) or highest-revenue pages with crawl/intent mismatches. If Search Console, Ahrefs, or DataForSEO MCP tools are connected, pull real impressions, CTR, and average position first.
2. **Analyze the current top 5 results:** Search the target keyword (when web tools are available) and compare the top-ranking pages against the user's page across:
   - Search intent match (guide, comparison, tool, landing page, pricing)
   - Questions and subtopics answered by top pages that our page misses
   - Concrete proof (benchmarks, screenshots, tables, pricing math, code/workflow examples)
   - Title CTR hook and above-the-fold clarity
3. **AEO / AI Citation Audit:** Check whether the page directly answers the natural-language questions buyers ask AI assistants. Ensure every key question has a direct, quotable answer in the first 2 sentences (under 40 words) followed by structured supporting evidence.

## 4. Phase 3 — Rewrite & Optimize (Anti-Slop Rules)

Apply concrete edits to close the gaps found in Phase 2:

- **Lead with the answer:** Put the direct answer in the opening 2 sentences of the page and under each major `H2`.
- **Ground every claim:** Replace vague marketing filler with real product facts, numbers, workflows, and comparison tables verified from the codebase or user context.
- **Strip AI writing patterns:** Eliminate generic openings ("In today's fast-paced world..."), hedge filler, and repetitive phrasing.
- **Wire internal links:** Add 2–5 contextual internal links from related high-authority pages in the repo pointing to the target URL using natural anchor text.
- **One finished win over ten drafts:** Fully ship one high-impact page fix or refresh per daily run rather than spreading shallow edits across the entire site.

## 5. Phase 4 — Ship Safely & Persist Iteration Log

When repository write access is available:

1. **Always branch first:** Create or switch to a branch named `seo/autopilot-YYYY-MM-DD` (never commit directly to `main` unless the user explicitly overrides this).
2. **Verify build/lint:** Run the project's build, typecheck, or link-checker commands before finalizing changes.
3. **Update persistent state:**
   - Append a dated entry to `seo/log.md` (and `~/.seo-aeo-state/global-log.md` in local mode) containing: URL/file changed, target keyword, baseline rank/issue, exact edits made, and next review date (7–14 days out).
   - Update `seo/backlog.md` with the next highest-impact action.
4. **Open a reviewable PR (or print diff summary):** Summarize what broke, what changed, why it improves Google + AI search visibility, and what to check on the next cycle.

## Safety & Honesty Guardrails

- Never fabricate rankings, traffic figures, search volume, or customer testimonials; mark estimates clearly or pull from connected analytics/MCP tools.
- Never promise guaranteed #1 rankings—treat every change as a measurable hypothesis tracked in `seo/log.md`.
- Always flag edits to `robots.txt`, canonical tags, or redirect rules prominently for human review before merging.
