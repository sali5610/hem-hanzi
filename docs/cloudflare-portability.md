# Cloudflare Workers Free portability and account continuity

Decision 2026-12-07: user approved moving Hẻm Hanzi from ChatGPT Sites to Cloudflare Workers Free with D1 and Google sign-in; zero paid hosting/domain; no reset. This is migration preparation, not a release. Keep old site, database and account intact. Do not modify main, live schema, user records or hosting until verified cutover. Existing V2/FSRS work remains gated and independent.

## Verified source baseline

- development: 01a5241f5f3f6b28ab8b98dc3588d1aa6b3cb904
- GitHub main at inspection: 8fe00ed9d525ecb3d4e86fcc9b3bbdaa26589b43. Actual Sites deployed tree still needs independent confirmation.
- app/chatgpt-auth.ts trusts Sites-dispatch identity headers; README specifies IDs are site-scoped. Never trust those headers on a public standalone Worker. Replace with verified server-side session identity; do not use email or client-supplied owner for authorization.
- worker/index.ts + vite.config.ts use Vinext and Cloudflare Vite; .openai/hosting.json provides binding name DB, not an independently accessible D1 resource. Placeholder UUID is not a real remote database. No actual Cloudflare account access/DB access established in this chat.
- On inspected main, GET /api/progress reads only authenticated owner and returns {owner, revision, data, receipts}. DB table player_saves stores owner, revision, payload, mutation (receipts including reset epoch). Preserve these fields and all unknown nested data. POST uses CAS revision, per-device receipts and epoch; DELETE is destructive and must never be used in transfer.
- Legacy client public/cloud-save.js uses four known save keys and origin-specific localStorage plus IndexedDB baseline/pending metadata. Different origin does not carry browser data or cookies. Lane audio is separately local; capture preferences and any other local-only state, do not claim cloud JSON contains everything.

## Phase A: non-destructive backup and ownership

1. Confirm actual live Sites source version and response contract. On each old device complete cloud sync, reconcile pending changes and stop learning during final capture. Keep PWA installed and do not clear storage. If sync fails, retain local state and capture/reconcile it separately, not simply use the last cloud row.
2. Prefer a private full D1 export if authorized independent DB access exists (Cloudflare D1 official import/export docs). Never request/print secrets or commit SQL/data. If Sites-managed D1 cannot be accessed, use authenticated old-site GET /api/progress in user's own signed-in browser as read-only per-owner export; save original JSON securely outside repo. Verify successful response, expected owner, revision, receipts and meaningful progress. Validate file privately with scripts/validate-sites-backup.mjs; checksum and compare final source revision, counts and key-level contents. This is a shape/checksum preflight, not proof of completeness or ownership, and not an importer. Empty/failed export blocks transfer. Preserve local-only state and any pending save separately. Do not paste data in chat.
3. Establish explicit one-time ownership link between authenticated old Sites account and verified Google OIDC subject (issuer + subject). For single-owner transfer, operator-controlled private verified backup and explicit authenticated Google account association can be used; no public import route, email-only matching, raw identity header trust, or client-chosen owner. Record old owner -> verified new identity in server-controlled mapping; preserve existing progress ID when possible. Never expose another owner's backup. Require security review of linking procedure before implementation.

## Phase B: standalone staging

- Confirm existing Cloudflare Free account access, no paid add-ons, free workers.dev URL; use separate staging Worker and test D1, not Li resources. Keep production/main/Sites unchanged. Use stable verified main/live-compatible baseline or separately reviewed migration branch; never accidentally release incomplete development storage V2 or FSRS.
- Separate standalone build configuration from Sites hosting config and local mock. Strip spoofable identity headers; use server-side verified Google OAuth/OIDC session with state, nonce, PKCE as applicable, strict callback/issuer/audience/expiry verification, secure HttpOnly SameSite cookies, CSRF/origin controls, safe redirect, logout and owner isolation. Secrets only in Cloudflare runtime or protected CI environment. Do not make mock auth available remotely.
- Configure real DB binding, generated worker + assets, free-tier CPU/build/storage checks, CI and manual release gate. Reuse original D1 only if independently authorized and compatible; otherwise provision a separate private D1 and import via verified one-time process. No migration writes before backup, dry run and explicit cutover. Do not connect preview to production progress. Do not use placeholder DB UUID or automatically create paid resources.
- Validate synthetic data first: exact restore of every key and unknown fields, receipts/epoch, no duplicate owner, reject altered proof/cross-account read or write, prevent stale writes or empty overwrite, retry without duplicate, logout/session expiry, offline reopen, PWA install, two-device sync and pending board restore. Validate actual build/Worker and assets, free-tier limits including CPU/asset sizes.

## Phase C: actual account cutover

- Confirm old authenticated account, fresh backup and local pending reconciliation; source revision/digest unchanged after final capture. Import only to an empty verified target or explicitly reconciled target with no overwrite, preserve receipts and reset epoch. Verify canonical equivalence and UI counts (lessons, cards, ranks, due dates, history, in-progress boards); compare data on iPhone/iPad. Any mismatch blocks cutover; no reset as fallback.
- Keep old origin and original backup intact, avoid independent concurrent writes after switch. Do not silently switch back to stale old data if new app received writes; reconcile/export new changes before rollback. Establish explicit release approval and update deploy workflow only after all gates pass.

References: https://developers.cloudflare.com/d1/best-practices/import-export-data/ ; https://developers.cloudflare.com/workers/wrangler/configuration/ ; https://developers.cloudflare.com/workers/ci-cd/builds/configuration/

Status: preflight and migration decision only. No live backup, account linking, credentials, Cloudflare resources, deployment, or data transfer completed.

## Standalone build scaffold (development only)
Use `npm run build:standalone-qa` in a separate clean checkout (generated dist may replace the ordinary local build output). No remote deployment or credentials needed. Excludes Sites and connector preview plugins, intentionally has no D1 binding, disables workers.dev and preview URLs, and uses a distinct Worker name. API/auth routes denied, untrusted identity headers removed, read requests only reach guest shell/assets. Not a usable authenticated production app. Do not deploy scaffold. CI runs guard tests and separate build; verify artifacts before adding staging-only D1 and OAuth. Default Sites build unchanged. Reference: https://developers.cloudflare.com/workers/vite-plugin/reference/programmatic-configuration/ .
