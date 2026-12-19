# Cloudflare Pages deployment — ApplySaathi

Existing public site: https://applysaathi.pages.dev

The user's agreed editing workflow is managed through ChatGPT's connected GitHub integration. The user does not need Termux for routine source edits or pushes. Code changes are committed to the existing GitHub repository, then GitHub Actions deploys to the existing Cloudflare Pages project.

- Repository: `trivedishaan930-sketch/applysaathi`
- Branch: `main`
- Pages project: `applysaathi`
- Deploy output: repository root (`.`)
- Functions folder: `functions/`
- Wrangler config: `wrangler.jsonc`
- Cloudflare deploy: Wrangler Action v4.176.0
- Workers AI binding: exactly `AI`
- Model: `@cf/qwen/qwen3.8-27b`
- Plan: Workers Free only; no paid fallback, no prepaid credits.

GitHub Actions requires repository secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Keep values in GitHub Secrets; never commit or print them.

## Automatic checks

Every push installs Playwright/Chromium, runs mocked API contract tests, deploys, then checks the live site at mobile/tablet/desktop emulated widths, TXT parsing and consent gates, robots/sitemap and essential assets. Browser emulation is not the same as physical Android handset testing. Live AI inference is not called on every push so the daily free allocation is preserved.

## Search/indexing

`robots.txt` allows public pages and excludes only `/api/`. `sitemap.xml` lists canonical home, Resume Fixer, Job Application Assistant and Privacy URLs. Submit the sitemap and request indexing for the home and two feature pages in Google Search Console after deployment. Indexing is not guaranteed or instantaneous.

## AI and privacy

The Pages Function uses Workers AI through `env.AI`. Text is transmitted only after explicit consent and a user-triggered generation action. Use synthetic data for tests. The privacy contact is `applysaathi@gmail.com`.

Keep the Cloudflare account on Workers Free. Workers AI's free daily allocation is finite; when exhausted, requests fail until reset. Do not add Grok/xAI API, hosted Ollama cloud inference or a paid fallback under the ₹0 rule.
