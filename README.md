# ApplySaathi — two-feature MVP preview

ApplySaathi is a separate, mobile-first career utility for Indian freshers and candidates with 0–3 years of experience. The approved scope is exactly:

1. **Resume Fixer** — read a resume locally, compare it with one target job description, review an extracted Candidate Profile, and prepare an evidence-based resume draft.
2. **Job Application Assistant** — reuse the confirmed profile to prepare a cover letter, application email, LinkedIn headline/About, application-answer drafts and interview preparation for one target role.

The product is free at point of use. Budget is ₹0. There are no payments, subscriptions, ads, paid fallbacks, user accounts or resume database in this preview.

## Repository source packaging

The complete source tree is stored in `applysaathi-src.tar.gz` to keep the GitHub connector upload binary-safe. During a Cloudflare Pages build, `_build.sh` extracts this archive into the repository root and removes the archive and script from the published output. The extracted site remains plain static HTML/CSS/JavaScript plus a Pages Function; no dependency install is needed.

## Project structure (after extraction)

- `index.html` — ApplySaathi homepage.
- `resume-fixer.html` — Resume Fixer workflow.
- `job-application-assistant.html` — Job Application Assistant workflow.
- `privacy.html` — preview privacy notice draft; owner contact and legal review remain incomplete.
- `assets/js/flow-core.js` — local document extraction, temporary tab session, API call helper.
- `assets/js/resume-fixer.js` — Resume Fixer interface and flow.
- `assets/js/application-assistant.js` — Application Assistant interface and flow.
- `functions/api/generate.js` — Cloudflare Pages Function for AI requests; no API keys are stored in source.
- `_headers` — security headers and restrictive content security policy.
- `docs/` — deployment and testing notes.

## Document input support

- TXT: read directly in the browser.
- DOCX: the browser reads `word/document.xml` from the document package; no file upload to the Worker.
- PDF: selectable text is extracted in the browser using Mozilla PDF.js 6.5.438, loaded on demand from jsDelivr. The PDF bytes stay in the browser; only extracted text is sent after consent. A network connection is needed to load the parser.
- Scanned/image-only PDFs, OCR, legacy `.DOC` and files above 5 MB are not supported. PDF is limited to 10 pages in this preview.
- Output is copyable text, TXT download and browser Print / Save as PDF. Direct DOCX export is not implemented yet.

## AI configuration (Cloudflare Pages)

The homepage and workflows can be previewed as static files. For generation, deploy the project as a **separate Cloudflare Pages project** and configure a Workers AI binding:

1. The user confirms that GitHub is already connected to Cloudflare. Do not ask them to reconnect or repeat GitHub authorization. Open the existing ApplySaathi Pages project linked to `trivedishaan930-sketch/applysaathi` and verify its production branch is `main`. Keep the project and settings separate from Agra AI.
2. Set the production build command to `sh ./_build.sh` and the output directory to the repository root (`.`). The build script extracts the compressed source bundle into the project root and removes the packaging files before upload. The `functions/` folder must stay at the repository root so Pages can compile `/api/generate`.
3. In the Pages project dashboard, open **Settings → Bindings → Add → Workers AI**, select the Production environment (and Preview only when intentionally testing), and set the variable name to exactly `AI`. Redeploy after adding the binding.
4. Keep the Cloudflare account on **Workers Free**. Do not upgrade to Workers Paid, enable prepaid AI Gateway credits, or add a paid fallback. Do not configure other paid services.
5. The Worker calls `@cf/qwen/qwen3.8-27b`. The model ID and parameters were checked against the Cloudflare model page on 17 December 2026. The official Qwen3.8-27B model card lists Apache 2.0; recheck the hosted-model terms before deployment because availability and service conditions can change.
6. Do not place account IDs, tokens, secrets, resumes, Candidate Profiles or user test data in this public repository. The current design uses a Cloudflare binding and does not require a client-side API token.

**Important zero-budget limit:** Cloudflare currently documents 10,000 Workers AI Neurons per day at no charge on Workers Free. On Workers Free, further AI operations fail when the free allocation is exhausted; there is no paid fallback in this source. Workers AI on a Paid plan can charge above the free allocation, so this project must not use a Paid plan or prepaid credits. The account owner should verify the plan before enabling the binding.

The Pages Function has input caps, same-origin checking, consent enforcement, a honeypot and a small per-isolate session rate limit. The per-isolate limiter is only a lightweight abuse guard, not a global abuse-control service; clients can create new session IDs, so this is not strong abuse prevention. Configure and test additional free protections before a public beta. No request/resume text is written to application logs or a database by this code.

## Privacy and factual accuracy

- The user must explicitly consent before text is sent to Workers AI.
- Cloudflare's current Workers AI data-use page says standard inference has zero data retention after processing and that Customer Content is not used to train AI models; Cloudflare may retain operational metadata. Model-provider licence terms also apply.
- Candidate Profile data is kept in browser `sessionStorage` for reuse within the same tab and can be removed with “Clear this session”.
- AI output is still fallible. The app asks users to review the extracted profile and confirm facts before generation. This is not a guarantee that every AI claim is correct.
- No real person details or candidate examples belong in public fixtures. Use synthetic test content only.
- `privacy.html` is a draft, not a final legal notice. It must be completed with verified owner/contact and appropriate review before enabling public AI processing.

## Local preview

You can open `index.html` directly to inspect the homepage. The workflow UI and local document extraction can be previewed using a local static server (not `file://`). A plain static server does not run the Pages Function, so `/api/generate` will return 404 unless you use a Pages Functions development environment. Do not run `wrangler pages dev --ai AI` casually: live AI binding tests access your Cloudflare account and consume Workers AI usage. Run the dependency-free mocked API test with `npm run test:api`; it does not call a live model.

## QA status

See `PREVIEW-CHECKS.md` for current evidence and limitations. The project includes `npm run test:api` for the mocked Worker API checks; browser UI tests were executed in the development environment and are recorded there. The UI workflows have passed browser tests using synthetic data and mocked AI responses; the Worker passed mocked binding, consent and origin checks; a synthetic DOCX extracted in Chromium. This does not prove real model behaviour. Live Cloudflare AI integration, Hindi/Hinglish quality, quota-exhaustion behaviour with the real provider, PDF.js CDN loading, real Android-device QA, production privacy/legal review and a security review remain open. Do not call the site launch-ready yet.

## Product boundaries

- Exactly two main features. No job board, auto-apply, MSME, legal, tender, voice bot or additional product.
- No fabricated achievements, skills, dates, metrics, degrees, employers or credentials.
- No Agra AI code, DNS, Cloudflare project, Firebase or other infrastructure is used or modified.