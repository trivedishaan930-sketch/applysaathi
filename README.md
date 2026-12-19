# ApplySaathi

ApplySaathi is a mobile-first, free career utility for candidates at all career stages, including experienced and corporate-role applicants. Exactly two features: **Resume Fixer** and **Job Application Assistant**. No job board, auto-apply, payments, subscriptions, advertising, paid AI fallback, or Agra AI integration.

## Deployment

The owner has configured a Cloudflare Pages project at `applysaathi.pages.dev`. GitHub Actions deploys the repository root to the existing Pages project when `main` is pushed.

- Repository: `trivedishaan930-sketch/applysaathi`
- Production branch: `main`
- Deploy command: `wrangler pages deploy . --project-name=applysaathi --branch=main`
- Build artefacts: repository root (`.`); there is no bundler/build step.
- Pages Functions: `functions/` at the repository root.
- Wrangler config: `wrangler.jsonc` is the Pages configuration source of truth.
- Workers AI binding: `AI` in `wrangler.jsonc`, available as `env.AI`.
- GitHub Actions requires repository secrets named `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Their values must never be committed or printed.
- Wrangler Action v4 is required so Wrangler v4 reads the JSONC configuration.

The Function at `functions/api/generate.js` serves `POST /api/generate` and uses `@cf/qwen/qwen3.8-27b`. Do not add a browser API key. Keep the Cloudflare account on Workers Free only.

## Product behaviour

Resume Fixer parses PDF/DOCX/TXT in the browser, compares an existing resume to one job description, asks the candidate to review and confirm extracted facts, and prepares an evidence-based text draft. Job Application Assistant prepares editable application drafts from a confirmed Candidate Profile and one target job: role-fit briefing, cover letter, application email, practice application answers, professional introduction, LinkedIn copy, role-specific interview preparation and follow-up email.

Text is sent to Workers AI only after the user explicitly ticks the consent checkbox. No application is auto-submitted. Candidate claims must be supported by supplied or confirmed facts.

## Limits and privacy

Uploads are limited to 5 MB. Selectable-text PDFs are limited to 10 pages; scanned PDFs/OCR and legacy DOC are unsupported. PDF.js is loaded on demand from jsDelivr. Output is copyable text, TXT, or browser Print/Save as PDF; direct DOCX export is not implemented. Candidate Profile uses same-tab `sessionStorage` keys `applysaathi.profile.v1` and `applysaathi.session.v1`.

Workers Free has a limited daily Workers AI allocation. When exhausted, generation must fail with a clear limit message; never upgrade or use a paid fallback. The in-memory session limiter is per isolate, not a global abuse control.

`privacy.html` is a draft, not a final policy. Verified owner/contact details, grievance handling, retention/deletion and incident details, and legal review are required before public launch.

## Tests

Run `node --check` on every JavaScript file and `npm run test:api`. The API smoke test uses a mocked AI binding only. The workflow contains a one-time live smoke-test condition for the explicitly labelled release commit `[live-ai-smoke]`; it sends synthetic fixture text once and does not use personal data.
