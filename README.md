# Veritas

Private pre-publication media review prototype. The React/Vite UI, FastAPI, PostgreSQL and bounded in-process worker run as one local application. The server serves the Vite build and OpenAPI at /docs. All model inference runs on the server. No external publication occurs.

## Windows quick start

In PowerShell at the repository root with Node 24, npm, Git and uv available, run the following once. Dependencies and models are already installed in the prepared local workspace.

    npm.cmd ci
    npm.cmd run build
    uv venv --python 3.12 .venv
    uv pip install -r requirements.txt
    .venv/Scripts/python backend/models.py

For subsequent starts, run the following and open [Veritas](http://127.0.0.1:8010).

    ./start.ps1

Windows x64 uses the optional embedded PostgreSQL binaries from npm. PostgreSQL listens on 127.0.0.1 port 55489 with a random password in .private/key. Database, files and local screenshots reside under .private. Do not share that directory. Stop the API with Ctrl+C. To stop the local database after stopping the API, run the following from the project root.

    node_modules/@embedded-postgres/windows-x64/native/bin/pg_ctl.exe -D .private/db stop -m fast

For a fresh disposable evaluation, after shutdown move .private to a protected backup location, then start again. Restore the original folder only with the server and database offline. For portable backups use a matching pg_dump and pg_restore, plus a consistent snapshot of private objects and a protected credential backup. Restore into an isolated database first, verify object digests and revoke restored sessions. Backup recovery has not been rehearsed.

## Linux or separate database

Use Python 3.12, Node 24 and a fresh dedicated PostgreSQL database with an owner connection. PyAV wheels supply the FFmpeg libraries. No separate FFmpeg executable is required. Install libgomp1 on Debian if needed. Use a private machine for demo mode.

    npm ci
    npm run build
    python3.12 -m venv .venv
    source .venv/bin/activate
    pip install -r requirements.txt
    python backend/models.py
    export DATABASE_URL='postgresql://USER:PASSWORD@localhost:5432/veritas'
    export VERITAS_DEMO=1
    python -m uvicorn backend.main:app --port 8010

The environment example documents variable names. Export them in the process environment. The API applies backend/schema.sql at startup. A single worker thread claims queued cases with SKIP LOCKED. Five-minute leases recover after crashes. After three claimed attempts the next claim records failure. For development, npm run dev proxies /api to port 8010. Rebuild after frontend edits for the combined server.

## Local evaluation

Use Sign in and select a demo role. For manual login use contributor@studio.test, reviewer@studio.test, admin@studio.test, auditor@studio.test or participant@studio.test with password Inspect-Local-42. The same accounts exist under sandbox.test for automated evaluation. Never expose demo mode to the internet. Use separate browser sessions or sign out before switching roles. Sessions last eight hours. The draft button preserves context in the current tab until sign-out. Files must be reselected.

1. As contributor choose New review. Upload fixtures/rings.jpg, declare Owned, AI No, No speech and fill in all other context. Submit. Recorded model signals can change the result. Use fixtures/pulse.mp3 for an audio example. Click a finding to inspect its evidence.
2. Open the pending case as reviewer. Approve only after GO, or explicitly block or request changes. A submission with unknown AI disclosure illustrates an ordinary FLAG. Resolve only with justified supporting evidence. A Licensed submission without a document requires resubmission with proof. Denied triggers a hard BLOCK with the default policy.
3. From the contributor account submit a revision from the case page. Original findings, past decisions and version links remain visible. Use the reviewer's history, JSON, print to PDF and Audit trail to inspect what happened.
4. Admin manages role sets, application limits, published policy versions and authorized catalog descriptors. A publication or registry change conservatively invalidates prior approvals across the organization. Pending decisions must be reassessed. The overview marks stale versions. Policy selectors use case-insensitive exact matches. The in operator uses comma-separated values. Preview uses a fixed example. Rules are organizational examples only.
5. Optional adult participants can self-enroll one specific, authorized portrait with scoped permission. An independent admin must verify consent outside the app and activate it. No liveness or age verification. Raw enrollment images are discarded after extraction. Only the descriptor, pseudonymous identifier and scope are used for comparisons. Withdrawal removes the descriptor and invalidates assessments. Expired face descriptors are purged hourly. No voice enrollment or open identity search.

## Evidence and scoring

- Pillow reads stills, selected EXIF and XMP presence. PyAV decodes bounded clips and tags. At most five visual samples include the first and final decoded frames. Visual similarity uses a DCT pHash on the entire frame with threshold 0.90 or an exact SHA-256 match. Audio catalog search uses exact bytes only. A match is a review lead. Cropped or embedded logos can be missed.
- [CapCheck ViT ONNX](https://huggingface.co/onnx-community/ai-image-detection-ONNX) is an Apache 2.0 model conversion pinned to e3cfe99 in backend/models.py. Input is 224 × 224 RGB normalized to [-1,1]. The maximum sampled class 1 score at or above 0.85 flags by default. CIFAKE training does not establish accuracy on new generators or compressed media. The synthetic ring variants received different scores in local testing. Never treat these scores as calibrated probabilities.
- [YuNet](https://github.com/opencv/opencv_zoo/tree/main/models/face_detection_yunet) and [SFace](https://github.com/opencv/opencv_zoo/tree/main/models/face_recognition_sface) use the OpenCV Zoo March 2023 and December 2021 releases under MIT and Apache 2.0 respectively. SHA-256 checksums for all models are enforced before use. Detection threshold 0.88, minimum 48 pixels, at most ten detections per sample, cosine candidate threshold 0.363. Candidate matches always require review. Quality, pose, demographics and recording conditions may affect errors. No subgroup validation performed.
- c2pa-python performs embedded manifest checks. Missing credentials are inconclusive. Unsupported checks remain visible. Temporal deepfake detection, voice matching and synthetic speech detection are unavailable. No claims of legal, licensing or authenticity certification.
- Each dimension uses the maximum conclusive risk. Overall risk is rounded half up using weights of 35%, 40% and 25%. Unknown dimensions leave the total unknown. A triggered hard block, blocking high finding or total of 70 blocks. Unresolved required checks, flags, other high findings or a total of 30 flag. Otherwise GO allows a separate human decision. Confidence remains unknown absent a supported measure. Coverage excludes nonapplicable findings.
- Limits default to 10 MiB for images, 50 MiB / 60 seconds for video and 25 MiB / 120 seconds for audio. Proof accepts images and PDF up to 5 MiB. The local workspace quota is 5 GiB of original media. No antivirus is bundled. Use trusted fixtures. Media expires after 90 days by default with hourly cleanup in batches. Administrators can delete files from a review. Case metadata, selected evidence and audit history remain. Contact the workspace administrator for removal requests.

## Checks

With the local demo running, run these from the root. The browser test needs Chrome on Windows or Playwright Chromium on Linux. The integration test creates records, publishes a policy and changes the registry in sandbox.test. The browser test creates a synthetic review in studio.test.

    .venv/Scripts/python -m pytest -q backend
    .venv/Scripts/python verify.py
    node smoke.mjs
    .venv/Scripts/ruff check backend verify.py
    npm.cmd run build

Use python instead of .venv/Scripts/python on activated Linux environments. Regenerate synthetic assets with python backend/fixtures.py. CI setup is in .github/workflows/verify.yml. See TESTING.md for the local evaluation boundary.

## Hosting configuration

The Dockerfile builds the static app and a single FastAPI process with a bounded worker. Use render.yaml for a Render Web Service. Set the private database URL, first administrator email and long random password, Supabase project URL and backend-only service key. Use a fresh PostgreSQL database and a private media bucket with a 50 MiB object cap, no anonymous read/write policies and no overwrite permissions for users. Do not enable demo mode. First startup creates the administrator. Remove bootstrap secrets after provisioning. Verify /ready and create separate contributor and reviewer accounts. Keep the service awake to process jobs.

With Supabase configured, the browser sends original assets directly to a signed private upload path, then FastAPI checks the stored bytes. Abandoned tickets expire and are swept on a schedule. Proof documents and enrollment images pass through the API. The API authorizes reads and streams responses via authenticated requests. Server-side sessions use random bearer secrets, stored hashed in PostgreSQL. RLS denies ordinary database clients. FastAPI connects as owner and enforces tenant and role filters. This is not independent row-level enforcement for the privileged backend. Keep database and storage keys private.

Alternatively use the Vercel SPA config for the Vite frontend, set VITE_API_BASE_URL to the HTTPS Render origin without a trailing slash, and CORS_ALLOWED_ORIGINS to the exact frontend origin. Do not put secrets in VITE_ variables. Verify host request limits, account permissions, budget, region, database connection mode, object lifecycle and CPU/RAM capacity before use. The cloud path is untested.

## Distribution and operational limits

React, Vite and Three.js use MIT licenses. Inter uses OFL. Lucide uses ISC with inherited MIT portions. FastAPI is MIT, PostgreSQL uses the PostgreSQL License, ONNX Runtime is MIT, OpenCV is Apache 2.0 and c2pa-python offers Apache 2.0 or MIT. Review the pinned packages, bundled FFmpeg codecs and model terms for your distribution. This prototype has no production security sign-off. Place a size-limiting gateway in front of the API, isolate untrusted decoding in a resource-limited sandbox, restrict worker network access, encrypt protected storage and arrange independent privacy and security review before processing real sensitive material.
