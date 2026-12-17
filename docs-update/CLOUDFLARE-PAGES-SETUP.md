# Cloudflare Pages setup — ApplySaathi

This guide applies only to the separate ApplySaathi project. Do not select or modify Agra AI's Pages project, DNS, domains or repository.

## Existing GitHub connection

The user confirms that the ApplySaathi GitHub repository is already connected to Cloudflare. Do not repeat GitHub authorization or create a duplicate project. Open the existing ApplySaathi Pages project and verify that it is connected to `trivedishaan930-sketch/applysaathi` with production branch `main`. If the repository is not shown in that existing project, stop and inspect the account before changing anything.

## Build configuration

The public repository stores the source tree as a compressed archive so the upload can be transferred without corrupting binary data. Cloudflare runs `_build.sh` to expand the source before publishing.

- Repository: `trivedishaan930-sketch/applysaathi` (user-approved Public visibility).
- Confirm the repository contains source only. Never add API tokens, Cloudflare secrets, real resumes, Candidate Profiles or personal test data.
- Build command: `sh ./_build.sh`. The script extracts `applysaathi-src.tar.gz` into the repository root and removes the packaging archive/script from the deployed output.
- Build output directory: `.` (repository root).
- Root `functions/` directory must be included so Cloudflare Pages compiles `/api/generate`.

## Enable AI without a key in the browser

1. In the existing ApplySaathi Pages project (already linked to GitHub per user confirmation), verify the production build settings below; do not create a duplicate.
2. In the new ApplySaathi Pages project, open Settings → Bindings → Add → Workers AI. Select the Production environment (and Preview only when intentionally testing), then set Variable name to exactly `AI`. Redeploy after adding the binding.
3. Keep the account on Workers Free. Do not upgrade to Workers Paid or enable prepaid credits. The source has no paid fallback.
4. The API endpoint is `/api/generate`.
5. Smoke-test with synthetic candidate data only. Confirm missing binding fails clearly; confirm the AI binding returns valid JSON; test consent required, same-origin checks, input caps and quota-exhausted failure.

Cloudflare Pages Functions' Workers AI binding is configured in the dashboard. No account token is needed in client-side JavaScript or in this repository.

## Free use and quota

As checked 17 December 2026, Cloudflare lists 10,000 Workers AI Neurons/day at no charge. On Workers Free, operations fail when that daily allocation is exceeded; on Workers Paid, usage above the allocation is billed. The project must remain on Workers Free and must not use prepaid AI Gateway credits.

This is a small constrained beta quota, not unlimited AI. Do not promise users unlimited generation. If quota is exhausted, stop and explain; do not switch model/provider or charge users.

## Pre-launch checks

- Verify account plan and AI binding in the ApplySaathi project only.
- Complete and review the privacy notice with verified owner/contact details.
- The official Qwen3.8-27B model card currently lists Apache 2.0; retain this model attribution and recheck Cloudflare-hosted model terms before launch.
- Test Hindi and Hinglish outputs with synthetic resume examples; correct errors before inviting real users.
- Check output claims against source facts and keep a human confirmation step.
- Add free abuse protection suitable for public beta; the current in-memory session guard is only lightweight and does not provide global rate limiting.
- Test mobile Android and desktop, PDF.js library loading, PDF text extraction, DOCX extraction, scanned-PDF failure, quotas and API outages.
- Keep all pages `noindex` until the user approves a public launch and final domain/privacy details.
