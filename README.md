# ApplySaathi

ApplySaathi is a mobile-first, free career utility for Indian freshers and early-career job seekers. Exactly two features: **Resume Fixer** and **Job Application Assistant**. No job board, auto-apply, payments, subscriptions, advertising, paid AI fallback, or Agra AI integration.

## Existing Cloudflare Pages project

The owner confirmed that GitHub is already connected to Cloudflare. Use the existing ApplySaathi Pages project. Do not reconnect GitHub, create another Pages project, or change anything in Agra AI.

- Production branch: `main`
- Root directory: repository root (leave blank/default)
- Framework preset: None
- Build command: `exit 0`
- Build output directory: `.`
- Pages Functions: `functions/` at the repository root
- Workers AI binding: variable name exactly `AI`, Production environment
- Cloudflare account: Workers Free only; no paid fallback or prepaid credits

The Pages Function at `functions/api/generate.js` serves `POST /api/generate` and calls `@cf/qwen/qwen3.8-27b` through `env.AI`. The binding must be configured in the existing Cloudflare dashboard; this repository cannot create the dashboard binding.

## Product behaviour

Resume Fixer parses PDF/DOCX/TXT in the browser, compares an existing resume to one job description, asks the candidate to review and confirm extracted facts, and prepares an evidence-based text draft. Job Application Assistant prepares editable application drafts from a confirmed Candidate Profile and one target job: cover letter, application email, LinkedIn headline/About, application-answer drafts and interview preparation.

Text is sent to Workers AI only after the user explicitly ticks the consent checkbox. No application is auto-submitted. Candidate claims must be supported by supplied or confirmed facts.

## Limits and privacy

Uploads are limited to 5 MB. Selectable-text PDFs are limited to 10 pages; scanned PDFs/OCR and legacy DOC are unsupported. PDF.js is loaded on demand from jsDelivr. Output is copyable text, TXT, or browser Print/Save as PDF; direct DOCX export is not implemented. Candidate Profile uses same-tab `sessionStorage` keys `applysaathi.profile.v1` and `applysaathi.session.v1`.

Workers Free has a limited daily Workers AI allocation. When exhausted, generation must fail with a clear quota message; never upgrade or use a paid fallback. The in-memory session limiter is per isolate, not a global abuse control.

`privacy.html` is a draft, not a final policy. Verified owner/contact details, grievance handling, retention/deletion and incident details, and legal review are required before public launch.

## Checks

Run `node --check` on each JavaScript file and `npm run test:api`. The API smoke test uses mocked AI only; it does not make a live inference request. Local tests do not prove the production deployment or live Workers AI binding.
