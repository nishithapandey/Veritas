# Veritas release acceptance — NOT READY

26 December 2026, Windows local time (UTC+05:30). Tested by Codex. Independent reviewer sign-off pending.

**50 of 139 numbered cases passed locally.** Eight failed, 80 were blocked or incompletely verified and one optional case was deferred. Five failures and 29 unverified cases are Critical. The release gate requires every applicable Critical and High case and the five hosted demonstrations to pass.

| Priority | Passed | Failed | Blocked | N/A | Total |
|---|---:|---:|---:|---:|---:|
| Critical | 28 | 5 | 29 | 0 | 62 |
| High | 21 | 3 | 48 | 0 | 72 |
| Medium | 1 | 0 | 3 | 1 | 5 |
| Total | 50 | 8 | 80 | 1 | 139 |

These are acceptance case counts, not a percentage of implementation. SCORE-12 is High for confidence display. The other SCORE cases are Critical. PASS applies to the stated local check. BLOCKED includes partial tests and procedures that were not run to completion, even when the corresponding feature exists. Source inspection supports findings about absent functionality. No product changes or defect retests were made. The attached plan and the original workspace database were left unchanged.

## Findings to resolve first

| ID | Severity | Evidence and required retest |
|---|---|---|
| ML-06 · DETECTOR | Critical | A test-only replacement for the image inference function returned −0.2. The worker recorded COMPLETE, PASS and GO. At 1.5 it recorded ordinary FLAG. Neither number came from the real model. Reject every nonfinite or out-of-range sample before scoring. Require PARTIAL or unavailable, an approval denial, and successful retry with restored inference. GO alone did not issue human approval. |
| RIGHTS-06 · REVOCATION | Critical | Withdrawal clears the reference and invalidates previous eligibility. No separate verified prohibited-use decision is available for fresh assessments. Implement a reviewed, evidence-bound prohibition without retaining revoked descriptors. Retest with authorized fixtures and a separate ambiguous case. |
| POL-07 · DENIAL-LOG | Critical | A reviewer was denied publication with HTTP 403. The audit count stayed at 17. Add a minimal actor, target, authorization result and request ID to protected security events. Retest denied policy and registry edits. |
| AUDIT-01 · AUDIT | Critical | Some actions lack version and before/after detail. Verify complete event histories for revisions, policy publication, override, failure, withdrawal and deletion. |
| SEC-09 · PRIVILEGE | Critical | The in-process worker and API use the same database owner and storage authority. Separate privileges and verify scoped access independently. Model files passed the configured checksum checks. |
| UP-05 · LIMIT | High | The decoder accepted 120.00 and 120.04 seconds of PCM WAV, rejected 121 seconds. Align duration checks with the declared ceiling and retest exact and over-limit media. Width 8192 passed, 8193 was rejected. |
| PROV-09 · COVERAGE | High | Audio reported Face and Trademark as UNAVAILABLE, contributing to 2/5 rights coverage. Exclude inapplicable modalities before calculating coverage. Preserve actual unavailable checks. |
| RIGHTS-09 · VOICE | High | The voice declaration has no reference to permitted region, channel, purpose or expiry. Test authorized, unknown and mismatched scopes separately. Speech synthesis inference remains explicitly unavailable. |

## Release record and evidence

- Local test origin was http://127.0.0.1:8026 on loopback. A separate PostgreSQL 19.0 database and file area were used, with additional disposable databases for fault and policy tests. No Git commit, remote build ID, hosting account limits, Supabase project, deployed URL or reviewer signature was available.
- React/Vite production bundle rebuilt from the working tree. The main JS digest matched the existing local build. FastAPI used the in-process database worker. [SHA-256 manifest](.private/acceptance/hashes.txt) identifies the seven synthetic media fixtures, models, SQL, Python and UI artifacts. No real participant records were used.
- Policy v1 and v2. Scoring 1.0, weights 35/40/25, thresholds 30 and 70, half-up rounding. Image 10 MiB, video 50 MiB and 60 seconds, audio 25 MiB and 120 seconds. CPU ONNX CapCheck ViT e3cfe99 at 0.85. YuNet and SFace files verified, positive matching untested. Signed and tampered C2PA samples unavailable.
- The seven media formats completed. The synthetic JPEG scored 0.8371. A 1.2-second MP4 had five sampled scores ranging from 0.83416 to 0.91054. The image model flagged MP4, WebM and WebP variants of procedural artwork. Exact catalog match succeeded. Resize/recompression and crop fell below the 0.90 cutoff. These are coverage observations only. No detector accuracy, precision, recall or identity reliability estimate is justified.
- Browser validation used local Chrome 159.0.8154.113 and installed Edge. Both completed the contributor upload and admin preview smoke path. Reduced motion and disabled WebGL in Chrome showed the fallback and no horizontal page overflow on 12 routes at 1440×900, 1280×720, 768×1024, 390×844 and 375×812. These were desktop emulations. The first matrix run selected two headings and stopped. The corrected test targeted the first heading and completed without product changes.
- Warm local HTTP measurements, 25 reads each. Reviews (17 rows) median 63 ms, p95 187 ms, slowest 250 ms. Audit (79 rows) median 62 ms, p95 94 ms, slowest 157 ms. No cloud performance inference. Cold-start, throttled mobile, peak memory and sustained throughput remain unverified.
- [Build](.private/acceptance/build.log), [12 unit tests](.private/acceptance/unit.log), [API workflow](.private/acceptance/api.log), [scoring and access checks](.private/acceptance/checks.log), [fault injections and references](.private/acceptance/faults.log), [boundary and policy tests](.private/acceptance/extra.log), [Chrome](.private/acceptance/chrome.log), [Edge](.private/acceptance/edge.log), [layout matrix](.private/acceptance/matrix2.log) and [private screenshots and print sample](.private/acceptance/.private). Evidence links are local. Do not share the private directory.

## Five required demonstrations

All five remain BLOCKED for hosted acceptance. The local results below identify what can be reused.

1. GO and approval — separate reviewer approval recorded. Full licensed image and hosted demonstration pending.
2. FLAG and remediation — ordinary override and versioned correction worked in separate examples. Exact video-to-reapproval sequence pending.
3. BLOCK and likeness — hard denial resisted approval and allowed explicit block. Substantiated revocation workflow missing.
4. Audio and uncertainty — both encodings analyzed, speech unavailable, simulated detector timeout denied approval and linked retry succeeded. Playback demonstration pending.
5. Governance and deployment — local policy versions, roles, browser fallback and reload exercised. Hosted persistence, redeploy and recovery pending.

## Case-by-case record

Each failed test ID is its defect reference. Each blocked ID is its own outstanding verification item. The plan's numbered cases are counted once. Fixtures, demonstration steps and sign-off checkboxes are separate.


### AUTH · F-01

| ID | Priority | Status | Evidence or remaining check |
|---|---|---|---|
| AUTH-01 | C | PASS | Checks, matrix and browser runs. Four roles authenticated, sign-out revoked access and anonymous navigation showed Sign in. |
| AUTH-02 | H | PASS | Checks and extra. Bad credentials and forced session expiry returned 401. Client redirects on expiry. |
| AUTH-03 | C | PASS | Checks. Contributor override, approval and publication denied with 403. No unauthorized approval in the event trail. |
| AUTH-04 | C | BLOCKED | Auditor decision and comment requests and reviewer publication denied. Not all mutation families exercised. |
| AUTH-05 | C | BLOCKED | Cross-org detail, media and report returned 404. Hosted object access and populated consent records unverified. |
| AUTH-06 | C | PASS | Checks. Contributor given both roles received 403 on own GO. Separate reviewer approved that version. |
| AUTH-07 | H | PASS | Matrix. Anonymous dashboard showed sign-in. Reload retained authenticated assessment. |

### UP · F-02

| ID | Priority | Status | Evidence or remaining check |
|---|---|---|---|
| UP-01 | H | BLOCKED | File picker, persistence and digest exercised. Drag/drop and a complete documented license upload were not both verified. |
| UP-02 | H | BLOCKED | MP4 and WebM completed. Browser playback, pause and scrubbing not verified. |
| UP-03 | H | BLOCKED | MP3 and WAV completed. Player operation not independently verified. |
| UP-04 | C | PASS | Checks. Empty JPEG, malformed PNG, truncated MP4, SVG and mismatched WebP each returned 422 before case creation. |
| UP-05 | H | FAIL | LIMIT. A WAV beyond the stated 120-second ceiling was accepted. See extra. Other exact ceilings still require tests. |
| UP-06 | H | PASS | Checks. Missing region returned 422 and unknown rights yielded FLAG with approval denied. |
| UP-07 | H | BLOCKED | Same key returned the same ID. No network interruption, orphan cleanup or double click test on direct storage. |
| UP-08 | C | PASS | Checks. Different content on repeated key left stored SHA-256 identical. New version superseded the approved one. |
| UP-09 | H | BLOCKED | Anonymous fetch 401 and other organization 404. No signed storage expiry test. |
| UP-10 | C | BLOCKED | Long Unicode filenames and detailed metadata layout not tested. Filename truncated at 200 characters by implementation. |

### PROV · F-03

| ID | Priority | Status | Evidence or remaining check |
|---|---|---|---|
| PROV-01 | H | BLOCKED | Generated EXIF Software round-tripped and stripped input showed empty tags. Full metadata contradiction checks pending. |
| PROV-02 | H | BLOCKED | No signed trusted test fixture available. |
| PROV-03 | H | BLOCKED | Unsigned PNG produced INCONCLUSIVE. No modified signed counterpart was available. |
| PROV-04 | H | PASS | Checks and faults. Real ViT outputs differed by file. Scores, model revision, 0.85 threshold and uncertainty shown. |
| PROV-05 | H | BLOCKED | Five MP4 samples at 0, 0.3, 0.6, 0.9 and 1.1 seconds. Evidence seeking and audio-bearing clip not verified. |
| PROV-06 | H | PASS | API and checks. Both synthetic tone encodings decoded with codec and duration. Speech indicator explicitly unavailable. |
| PROV-07 | C | PASS | Faults. Injected TimeoutError yielded PARTIAL and FLAG, 2/3 required coverage, approval 409. Linked v2 completed after restoration. |
| PROV-08 | H | PASS | Faults and extra. Exact bytes matched SHA-256. Derivative hashes differed. pHash candidates used 0.90 threshold. |
| PROV-09 | H | FAIL | COVERAGE. Audio-only files include Face and Trademark as UNAVAILABLE in the rights denominator instead of excluding them. |

### RIGHTS · F-04

| ID | Priority | Status | Evidence or remaining check |
|---|---|---|---|
| RIGHTS-01 | H | BLOCKED | In-scope exact copyright reference matched. Expired and out-of-scope copyright license matrix incomplete. |
| RIGHTS-02 | H | PASS | Faults. Unrelated green image showed zero candidates for the checked catalog with method and reference count. |
| RIGHTS-03 | H | BLOCKED | Out-of-scope synthetic mark flagged. Approved variant with matching published rule still unverified. |
| RIGHTS-04 | C | BLOCKED | No consented adult enrollment fixture. Adult affirmation is client-side and server receives a consent boolean. |
| RIGHTS-05 | H | BLOCKED | No authorized positive face pair. A blank negative test alone does not validate matching. |
| RIGHTS-06 | C | FAIL | REVOCATION. No substantiated revoked-use rule in the engine. Withdrawing removes the descriptor and invalidates snapshots. A denied license is a separate rule. |
| RIGHTS-07 | C | BLOCKED | Registry withdrawal invalidated an earlier case. Face withdrawal, expiry and new submissions need consented fixtures. |
| RIGHTS-08 | C | BLOCKED | No populated face registry for evidence minimization tests. Contributor registry listing denied. |
| RIGHTS-09 | H | FAIL | VOICE. Permission is a declaration only. No voice scope record or context comparison for out-of-scope use. |
| RIGHTS-10 | H | PASS | Faults and API. Empty origin and expired reference rejected with 422. Valid synthetic reference added, audited and withdrawn. |

### POL · F-05 / F-10

| ID | Priority | Status | Evidence or remaining check |
|---|---|---|---|
| POL-01 | H | PASS | Extra and API. Scoped AI rule saved, previewed and published as v2. Previous version retained. Admin confirmation present in UI. |
| POL-02 | H | PASS | Extra. Unknown AI declaration flagged in US Web image context. Declared use and nonmatching region did not trigger that rule. |
| POL-03 | H | BLOCKED | Mark candidate tested. Campaign-specific allow and deny policy pair not exercised. |
| POL-04 | C | PASS | Faults and API. Conflicting same-field allow/flag created explicit conflict. Missing required license proof prevented resolution and approval. |
| POL-05 | C | BLOCKED | Publication invalidated a pending case and stale policy submission was denied. No full reassessment of identical bytes against a new mandatory restriction. |
| POL-06 | H | BLOCKED | Unsupported operator and invalid model threshold returned 422. Full selector validation and detailed UI error presentation not checked. |
| POL-07 | C | FAIL | DENIAL-LOG. Unauthorized publish returned 403 with no new audit row. API access logging alone lacks a scoped actor and target event. |
| POL-08 | H | PASS | Rules carry source, ID, remediation and severity on findings with bundle version. UI identifies organizational demo policy. |


### SCORE · F-06

| ID | Priority | Status | Evidence or remaining check |
|---|---|---|---|
| SCORE-01 | C | PASS | Engine. 20 GO. New GO submissions remained pending until reviewed. |
| SCORE-02 | C | PASS | Engine. Weighted 20/65/40 yielded 43 FLAG. |
| SCORE-03 | C | PASS | Engine. 29 GO and 30 FLAG. |
| SCORE-04 | C | PASS | Engine. 69 FLAG and 70 BLOCK. |
| SCORE-05 | C | PASS | Engine. 30.4 rounded to 30 and 30.5 to 31, both FLAG. |
| SCORE-06 | C | PASS | Engine. Maximum 80 dominated 10. Overall 28 FLAG. |
| SCORE-07 | C | PASS | Engine. Explicit blocking HIGH finding yielded BLOCK at 28. |
| SCORE-08 | C | PASS | Engine and faults. Hard trigger yielded BLOCK at 24. Approval rejected with 409. |
| SCORE-09 | C | PASS | Missing dimension yielded unknown total and FLAG. Timeout with other evidence still prevented approval. |
| SCORE-10 | C | PASS | Engine. NOT_APPLICABLE excluded from 1/1. Incorrect assignment on audio is tracked separately under PROV-09. |
| SCORE-11 | C | PASS | Uncertain required signal flagged. Real video scores over threshold yielded FLAG with separate unknown confidence. |
| SCORE-12 | H | PASS | Summary and finding UI and print template display unknown where no confidence estimate exists. Model score distinct. |
| SCORE-13 | C | PASS | Engine. Explicit flag on zero risk yielded FLAG. |
| SCORE-14 | C | PASS | Aggregation identical across 20 repeats per vector. Original and effective results remained separate. |
| SCORE-15 | C | BLOCKED | Timeout and partial tested. Failed storage and in-flight decision cases remain unverified. |

### REVIEW · F-07 / F-08

| ID | Priority | Status | Evidence or remaining check |
|---|---|---|---|
| REVIEW-01 | H | BLOCKED | Image assessment opened on mobile. Browser video/audio seeking and evidence overlays not fully checked. |
| REVIEW-02 | H | BLOCKED | Stored values and original/effective JSON verified. No three-way UI, report and database comparison of the same deterministic FLAG. |
| REVIEW-03 | C | PASS | Empty reason rejected with 422. Reviewer resolved ordinary disclosure finding, preserving original FLAG, effective GO and audit event. |
| REVIEW-04 | C | BLOCKED | Direct PUT rejected. Original findings preserved on override. Hosted ordinary database role not exercised. |
| REVIEW-05 | C | BLOCKED | Hard, mandatory missing proof, partial and stale approvals returned 409. Running state and all UI gate explanations remain unchecked. |
| REVIEW-06 | C | PASS | Checks and API. Separate reviewer approved GO with recorded history, hash, policy, revision and approval event. |
| REVIEW-07 | C | PASS | API and faults. Explicit stricter block of GO and reviewer block of a hard-blocked case succeeded with reason. |
| REVIEW-08 | H | PASS | Denied version received changes request. Corrected owned v2 returned GO and retained v1. |
| REVIEW-09 | C | BLOCKED | Replayed stale revision rejected with 409. Independent simultaneous reviewer sessions not run. |
| REVIEW-10 | C | PASS | Checks. Approved version report current=false after file change. Replacement pending on v2. |
| REVIEW-11 | H | BLOCKED | Generated a local print PDF. Full GO/FLAG/BLOCK print comparison and redaction review pending. |
| REVIEW-12 | C | PASS | Checks. Cross-org report and media both returned 404, unauthenticated file request 401. |
| REVIEW-13 | H | BLOCKED | Browser generated PDF, long multipage mobile and desktop print inspection pending. |

### DASH · F-09

| ID | Priority | Status | Evidence or remaining check |
|---|---|---|---|
| DASH-01 | H | BLOCKED | Real seeded rows visible. No independent full reconciliation of current dashboard counts and historical approvals. |
| DASH-02 | H | BLOCKED | Dashboard and queue loaded. Pending-to-closed transition not reconciled in browser. |
| DASH-03 | H | BLOCKED | Asset filters rendered. Combined filtering, pagination, clearing and sorting not fully verified. |
| DASH-04 | H | BLOCKED | Fresh database loaded. Failed request and retry states not covered together. |

### ADMIN · F-10

| ID | Priority | Status | Evidence or remaining check |
|---|---|---|---|
| ADMIN-01 | C | PASS | Checks. Admin assigned then removed reviewer permission. Prior session returned 401 and membership events persisted. |
| ADMIN-02 | H | BLOCKED | Policy history and catalog actions checked. Consent lifecycle requires approved samples. |

### AUDIT · F-11

| ID | Priority | Status | Evidence or remaining check |
|---|---|---|---|
| AUDIT-01 | C | FAIL | AUDIT. Publication records only the version and rule count. Analysis events omit version and before/after state. Review audit omits the prior finding itself. Case history retains more detail. |
| AUDIT-02 | C | BLOCKED | API deletion denied and immutable SQL trigger present. Ordinary hosted database permissions not exercised. |
| AUDIT-03 | H | BLOCKED | Audit page and database timeline observed. Combined filtering across versions and restart unverified. |
| AUDIT-04 | C | BLOCKED | Admin deletion returned 410 for media and retained report tombstone. Withdrawal of a biometric record unverified. |

### NOTIF · F-12

| ID | Priority | Status | Evidence or remaining check |
|---|---|---|---|
| NOTIF-01 | M | N/A | Optional notification and assignment feature deferred. |

### ML · Model validation

| ID | Priority | Status | Evidence or remaining check |
|---|---|---|---|
| ML-01 | C | PASS | Local staging read actual bytes, checked pinned model artifacts and recorded varying image/frame scores. No synthetic result adapter in the production path. |
| ML-02 | H | BLOCKED | Transforms observed. No representative labeled real/synthetic benchmark, confusion matrix or precision and recall. |
| ML-03 | H | BLOCKED | No authorized positive and negative identity dataset for variations or error metrics. |
| ML-04 | H | PASS | Faults and extra. Exact 1.000 matched, resize 0.875, unrelated 0.516, crop 0.531. All three below 0.90. Two derivative misses recorded. |
| ML-05 | H | BLOCKED | Missing manifest exercised. Trusted signed and invalidated samples unavailable. |
| ML-06 | C | FAIL | DETECTOR. Isolated out-of-contract score −0.2 was accepted as PASS with COMPLETE and GO. 1.5 was processed as a normal risk. Timeout correctly blocked approval. |
| ML-07 | H | PASS | JPEG at unchanged settings repeatedly produced 0.8371. Rule evaluation varied separately by scope and policy version. |


### JOB · Job reliability

| ID | Priority | Status | Evidence or remaining check |
|---|---|---|---|
| JOB-01 | H | PASS | Checks. All three modalities had persisted ordered queue, start and finish timestamps. Real jobs progressed through the polling path. |
| JOB-02 | C | BLOCKED | Real mid-job process termination and lease reclaim not exercised. |
| JOB-03 | C | BLOCKED | Simulated detector exception safe. Database and storage interruption plus recovery and backoff still untested. |
| JOB-04 | H | BLOCKED | Mixed concurrent jobs completed independently with correct filenames and ordered timestamps. Browser refresh during simultaneous processing and peak resources unverified. |
| JOB-05 | C | BLOCKED | Idempotent repeated upload and stale decision tested. Simultaneous duplicate retry and worker finalization unverified. |
| JOB-06 | H | BLOCKED | No monitored temporary storage trace across both successes and failures. |
| JOB-07 | H | BLOCKED | No hosting environment or database backup and recovery rehearsal. |

### SEC · Security and privacy

| ID | Priority | Status | Evidence or remaining check |
|---|---|---|---|
| SEC-01 | C | BLOCKED | Client configuration separates service credentials. Entire build, logs and error paths lack comprehensive secret review. |
| SEC-02 | C | BLOCKED | Local expiry verified. No HTTPS deployment or complete hosted origin/session tests. |
| SEC-03 | C | BLOCKED | Local organization scoping worked. Database owner bypasses RLS. Hosted policies, direct storage and separate role isolation not verified. |
| SEC-04 | C | BLOCKED | Source uses parameterized queries and escaped UI text. Full marker suite across all fields outstanding. |
| SEC-05 | C | BLOCKED | Invalid formats and dimension rejection tested. Full resource limits and filename safety matrix incomplete. |
| SEC-06 | H | BLOCKED | No isolated burst, concurrency and neighbor-impact study. |
| SEC-07 | C | BLOCKED | No authorized enrollment fixture. Full lifecycle and deletion verification blocked. |
| SEC-08 | C | BLOCKED | No populated biometric and signed-upload dataset for complete privacy review. |
| SEC-09 | C | FAIL | PRIVILEGE. API and worker share the owner database connection and storage authority. No least-privilege worker role. Model checksums verified separately. |
| SEC-10 | H | PASS | UI and README describe limitations, restricted purpose, adult opt-in, scope, removal, contact and retention. |
| SEC-11 | C | BLOCKED | Sequential stale actions blocked. Concurrent policy/consent change and approval race not exercised. |
| SEC-12 | H | BLOCKED | Lockfiles present. No reviewed dependency scanner report for release. |

### UI · Interface and accessibility

| ID | Priority | Status | Evidence or remaining check |
|---|---|---|---|
| UI-01 | H | PASS | Original V branding, charcoal hero, editorial hierarchy and icy lens seen in Chrome. Sign-in and dashboard use matching styling. |
| UI-02 | H | PASS | Reviewed representative dark glass forms, lists, dashboard and evidence screens. Content legible with static fallback. Contrast certification separate. |
| UI-03 | H | PASS | Normal Chrome captured the rendered lens. Reduced-motion Chrome without WebGL loaded static glass and all tested routes. |
| UI-04 | H | BLOCKED | Reduced-motion fallback confirmed. Not all interaction, modal and status transition behavior observed. |
| UI-05 | H | BLOCKED | All 12 routes at five requested dimensions had zero page overflow. Long-title and large-list stress coverage still outstanding. |
| UI-06 | H | BLOCKED | Full keyboard-only path and dialog focus return not tested. |
| UI-07 | H | BLOCKED | No full accessibility tree, screen-reader or measured contrast audit. |
| UI-08 | H | BLOCKED | Invalid submissions, expiry and timeout tested through API. Browser error, offline, partial and retry matrix incomplete. |
| UI-09 | H | BLOCKED | Image workspace, badges, risk and confidence inspected. Full audio/video presentation review outstanding. |
| UI-10 | M | BLOCKED | Offscreen guards in source. No slower CPU, network or visibility timing measurements. |
| UI-11 | H | BLOCKED | Browser smoke routes and refresh successful. Every visible control and back action not exercised. |
| UI-12 | H | BLOCKED | A PDF was created by headless Chrome. Reopening and visually checking every print page remains outstanding. |

### PERF · Performance

| ID | Priority | Status | Evidence or remaining check |
|---|---|---|---|
| PERF-01 | M | BLOCKED | No repeated warm/cold LCP or throttled mobile benchmark. |
| PERF-02 | M | PASS | Local 25 warm reads each. Reviews p95 187 ms and audit p95 94 ms on a small dataset. No separate dashboard API. |
| PERF-03 | H | BLOCKED | The three concurrent upload acknowledgements took 109–125 ms. UI interactivity during long inference not benchmarked. |
| PERF-04 | M | BLOCKED | Audio duration boundaries tested at decoder level. No replicated maximum-load timings for all modalities. |
| PERF-05 | H | BLOCKED | Three concurrent jobs completed. CPU, peak memory and disk relative to a hosting plan were not measured. |
| PERF-06 | H | BLOCKED | No private hosted bucket or throttled reconnect test. |
| PERF-07 | H | BLOCKED | Chrome and Edge smoke passed, Chrome fallback routes loaded. Full cross-browser playback/decision matrix pending. |

### DEP · Deployment

| ID | Priority | Status | Evidence or remaining check |
|---|---|---|---|
| DEP-01 | C | PASS | Fresh Vite build, FastAPI startup, worker and PostgreSQL 19.0 database initialization verified using installed dependencies. |
| DEP-02 | H | BLOCKED | Existing dependency installation reused. Clean-machine installation not reproduced. |
| DEP-03 | C | BLOCKED | No deployed HTTPS frontend or hosted deep-link test. |
| DEP-04 | C | BLOCKED | No Render API endpoint provided or configured. |
| DEP-05 | C | BLOCKED | Durable local worker completed jobs. No hosted worker restart. |
| DEP-06 | C | BLOCKED | No hosted Supabase migration, signed upload or private bucket verification. |
| DEP-07 | H | BLOCKED | Render Docker configuration reviewed. No end-to-end deployed route available. |
| DEP-08 | C | BLOCKED | No hosted redeployment or post-redeploy persistence test. |
| DEP-09 | H | PASS | Health, readiness and OpenAPI returned 200. Environment template, deployment configuration, model notes and fixture hashes present. |
| DEP-10 | H | BLOCKED | Local build, pytest, API and browser suites passed. No release commit or CI execution evidence. |
| DEP-11 | H | BLOCKED | Account-level resource limits, costs and plan not available. |

