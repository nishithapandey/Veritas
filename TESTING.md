# Veritas local evaluation

Status is partial against the companion Final Testing.md. No hosted commit was assessed. All results below are local to this Windows workspace. The prepared stack uses Python 3.12, FastAPI, Vite, Chrome, the installed Windows PostgreSQL 19 beta binary, private local files and the checksum-verified CPU models. The server process was observed around 239 MiB working set during one local run. This is a single reading, not a peak-memory benchmark or a hosting recommendation.

## Executed checks

| Area | Result |
| --- | --- |
| Vite production build | Passed. Lazy Three.js chunk exceeds the 500 kB warning threshold. |
| Ruff | Passed for backend and verification script |
| pytest | 12 passed. Weighted rounding, required and optional gaps, hard policy applicability, malformed media in seven formats and rejection of a blank face input |
| Local API evaluation | Passed. Real PostgreSQL jobs completed on all seven fixture formats. Separate sandbox and studio access exercised. |
| Decision workflow | Passed. Contributor approval rejected, reviewer override stored, stale revision rejected, approval and original/effective report checked, hard gate protected, corrected second version and stricter block recorded |
| Policy and registry | Passed. Admin draft, preview and publication, reviewer denied settings access, missing proof override denied, scoped synthetic reference matched then withdrawn, stale approval rejected |
| Chrome via Playwright | Passed. Landing overflow checked at 1440, 1280, 768, 390 and 375 px. Mobile sign-in, upload, context, analysis, assessment and desktop dashboard navigation succeeded. Sign-out and admin policy preview succeeded. |
| Visual check | Desktop lens edge artifact corrected and reviewed. Mobile preview, assessment and desktop dashboard inspected. |
| Content credentials | Real c2pa-python inspection reported missing credentials for an unsigned PNG. No positive trust-chain or tampering claim. |

## Observed outcomes with synthetic files

| Fixture and inputs | Automated result | Overall risk |
| --- | --- | --- |
| MP3 tone, owned, no speech | GO | 0 |
| WAV tone, unknown AI disclosure | FLAG, then effective GO after a justified resolution | 13 |
| JPEG rings, owned | GO | 0 |
| MP4 and WebM rings | FLAG on sampled ViT indicators | 19 |
| PNG rings, usage denied | BLOCK, then GO on corrected v2 | 24 then 0 |
| WebP rings | FLAG on ViT indicator | 19 |
| JPEG with missing required proof | FLAG | 13 |
| JPEG matching an out-of-scope demo trademark | FLAG | 26 |

The procedural artwork is not evidence of AI generation. Different outcomes on its variants demonstrate why these signals require review. A low total cannot negate independent hard rules. Synthetic tests are intentionally left in the local workspaces for inspection. The sandbox publication invalidated the eligibility of earlier evaluations, preserving the recorded decisions.

## Unverified and incomplete release gates

- No deployment credentials or linked host were available. Supabase signed uploads, hosted object deletion, Render, Vercel, Docker and remote CI are configured but have not been exercised. No cost or resource guarantees.
- No positive consented face pair, signed C2PA fixture, invalid signature sample, or representative detector benchmark was available. No calibrated accuracy, fairness, liveness or age claims. Enrollment is self-attested with manual independent authorization. Revocation invalidates eligibility and removes the descriptor instead of continuing biometric identification.
- Speech synthesis, voice identification and temporal deepfake detection are unavailable. Audio matching is exact-only. Brand matching is whole-frame only. No audio waveform, internet-wide search or external publication.
- Session drafts retain context only. Manual retry creates a linked version with fresh upload. The worker has a lease but no heartbeat or isolated subprocess watchdog. Original media is served for preview. No independently stored thumbnails, comprehensive XMP parsing or general-purpose policy conflict solver.
- Database ownership is privileged. The API enforces organization scoping and RLS denies non-owner browser roles. Stronger privileged-service isolation, malware scanning, adversarial media tests, separate storage and backup recovery drills, automated accessibility checks, cross-browser testing, load testing and detailed security review remain outstanding.
- Review settings and policy tools cover the core workflow. Assignment, bulk operations, notification center, escalation routing, comprehensive historical trends and full regulatory policy packs are absent. No production approval or complete P0 sign-off is implied.

## Evidence in the prepared workspace

See unit.log, verification.log, smoke-final.log and build.log. Local browser screenshots are under .private. Do not publish that directory. Run the documented suites again on an isolated deployment before a release decision.
