# Cloudflare Pages deployment — ApplySaathi

The existing Pages project is `applysaathi.pages.dev`. The user has a GitHub Actions deployment workflow in `.github/workflows/deploy.yml`.

## Current deployment method

- Repository: `trivedishaan930-sketch/applysaathi`
- Production branch: `main`
- Cloudflare Pages project: `applysaathi`
- Public project URL: `https://applysaathi.pages.dev`
- Deploy command: `wrangler pages deploy . --project-name=applysaathi --branch=main`
- Static files and Functions are deployed together from the repository root.
- No build bundle is generated; output directory is repository root (`.`).
- Pages Function source is under `functions/api/generate.js`, serving `POST /api/generate`.

## Wrangler configuration is the source of truth

`wrangler.jsonc` declares:

```json
{
  "name": "applysaathi",
  "pages_build_output_dir": ".",
  "compatibility_date": "2026-12-18",
  "ai": { "binding": "AI" }
}
```

Use Wrangler v4 in GitHub Actions. Wrangler JSON/JSONC configuration support began in v3.91.0; the previous v3.90.0 action did not meet that requirement. Pages treats the Wrangler configuration file as the source of truth for settings it defines. In the dashboard, the AI binding should appear as `AI` for the applicable Pages environment.

## GitHub Actions secrets

The workflow uses two GitHub repository secrets:
- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

Their values must remain in GitHub Secrets and must never be written into source, logs, or chat.

## Zero-budget policy

Keep Workers Free. Workers AI currently includes a limited 10,000-Neuron daily no-charge allocation; after that, requests fail until the quota resets. Do not upgrade, add prepaid credits, use paid fallback providers, or describe AI usage as unlimited.

## Deployment verification (18 December 2026)\n\n- Wrangler v4 deployment completed successfully. The one-time synthetic Resume Fixer smoke test returned HTTP 200 with structured candidate profile and job-requirement output. No real resume or personal data was used. The AI smoke test is deliberately not run on future pushes to preserve the daily free allocation.\n- Each future deploy checks the homepage, both feature pages, privacy page and essential static assets by HTTP GET.\n\n## Release verification

Confirm the home page and both feature pages load. Check the Functions route with a synthetic fixture only. A single live smoke test can consume part of the daily free allocation. Never use real candidate resumes for deployment tests.

`privacy.html` is still a draft and must be completed with verified owner/contact details, retention/deletion and grievance handling, and appropriate review before a public launch. The in-memory session limit is per isolate, not global abuse protection.
