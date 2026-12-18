# ApplySaathi QA and source recovery

Updated 18 December 2026.

The prior `applysaathi-src.tar.gz` was corrupt and is not used. The site is deployed directly from plain-text HTML, CSS, JavaScript and Pages Function files in the repository root.

Recorded local QA includes responsive browser checks at mobile, tablet and desktop widths, synthetic feature flows, browser-side DOCX parsing, and mocked AI binding tests. The API smoke test does not call a live model.

Not verified by these checks: live Workers AI inference, Cloudflare dashboard binding, production Pages deployment, physical Android-device testing, Hindi/Hinglish output quality, quota exhaustion, full penetration testing, legal review or public user beta. `privacy.html` remains a draft. Do not describe this as production-ready.
