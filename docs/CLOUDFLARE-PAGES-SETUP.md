# Cloudflare Pages deployment — ApplySaathi

The owner has already connected GitHub to Cloudflare. Use the existing Pages project linked to `trivedishaan930-sketch/applysaathi`. Do not repeat GitHub authorization, create another Pages project, or select Agra AI.

## Repository
- Repository: `trivedishaan930-sketch/applysaathi`
- Production branch: `main`
- Root directory: repository root; leave the advanced path blank/default.
- Framework preset: `None`.

## Exact Pages build settings

| Cloudflare Pages field | Value |
|---|---|
| Framework preset | None |
| Production branch | `main` |
| Root directory | blank / repository root |
| Build command | `exit 0` |
| Build output directory | `.` |

This project has no bundling step. Keep `functions/` at the repository root. Do not set output to `dist`, `public` or `build`. The `_build.sh` file is a no-op compatibility helper and is not required by this deployment.

The file-based Function route `functions/api/generate.js` maps to `POST /api/generate`.

## Workers AI binding

In the existing Pages project open Settings, choose Production, open Bindings, Add, Workers AI, and set the variable name to exactly `AI` (uppercase). Save and redeploy so the Function receives `env.AI`. Configure Preview separately only when deliberately testing Preview deployments. Do not add an API key to browser code.

## Zero-budget guardrails

Keep the account on Workers Free. Do not upgrade to Workers Paid, add prepaid AI credits, or configure a paid provider fallback. Workers AI has a limited free daily allocation. Once exhausted, requests should fail until the allocation resets. Never describe the service as unlimited free AI.

## Verification and release blockers

Confirm the homepage and two feature pages render and local assets load. `GET /api/generate` is not an inference test; the endpoint is POST-only. Use synthetic data for any live binding smoke test. Never send a real candidate resume without that person's explicit consent. Do not repeat live AI tests unnecessarily because accepted requests consume free allocation.

The in-memory rate limiter is per isolate and is not global abuse protection. `privacy.html` remains a draft. Verify owner/contact details, grievance handling, retention/deletion, incident handling and legal text before public launch. A successful static deploy is not a launch-readiness claim.
