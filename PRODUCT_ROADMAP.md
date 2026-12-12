# Hẻm Hanzi — Product roadmap

Last reviewed: 2026-12-13 (ICT). This is a living acceptance ledger, not a release authorization. Existing AGENTS.md, DESIGN_SYSTEM.md, GAMEPLAY_RULES.md and CONTENT_RULES.md remain authoritative. Preserve production hosting, D1, account data, approved learning flows and legacy SRS; Storage V2, adaptive FSRS and offline-shell flags remain gated. No production deployment from this phase. Work in development, batch changes and record exact SHA, evidence, remaining blockers and changelog.

## Status semantics
- NOT STARTED: no new work accepted for this phase; existing functionality is not implied absent.
- IN PROGRESS: source or tests being improved; no acceptance claim.
- FIXED / UNVERIFIED: code exists but relevant acceptance test not completed.
- VERIFIED (scope, SHA, environment): an actual successful test, never inherited to another SHA or environment.
- BLOCKED: missing prerequisite, device, provider access, or unresolved risk. A historical report is not proof of a current defect.
- READY: all entry/exit gates met, with explicit approval for any architectural or learning-rule change.

## Master sequence
| Phase | Status | Dependency | Outcome and acceptance |
| --- | --- | --- | --- |
| 1 — Foundation | IN PROGRESS / BLOCKED for exit | Current baseline | No known unresolved critical data loss or interrupted-learning defect; account isolation, recoverable checkpoints, audio and update/offline behavior verified; real-device gaps explicit. |
| 2 — Knowledge Architecture | NOT STARTED | 1 | Shared stable sense/character/radical/word/lesson identities; relationships, prerequisite graph, provenance, multilingual lexical categories and HSK-level extensibility validated; compatibility mapping for existing cards; no DB migration without approval. |
| 3 — Core Gameplay | NOT STARTED | 2 | Audit existing matching, component assembly, character recognition, compound construction and cumulative review; no prerequisite violation, ambiguous answer, uncontrolled reveal or inconsistent checkpoint; preserve approved mechanics and 12-item board limit. |
| 4 — Active Recall | NOT STARTED | 2, 3 | Distinguish recognition from unaided retrieval; first-attempt and hint evidence separated; shape/sound confusion and context recall measured independently; proposed new exercises and scoring approved before implementation. |
| 5 — Adaptive Learning | NOT STARTED | 1, 2, 4 | Evidence-based scheduling and manageable workload; compare existing SRS/relatedDue with alternatives using observed outcomes; no unapproved FSRS activation, migration or schedule change; recoverable and explainable recommendations. |
| 6 — Knowledge Transfer | NOT STARTED | 2, 3, 4 | Learners interpret and recombine familiar vocabulary in unseen, level-appropriate contexts; validated distractors, sense links, sentence patterns and feedback; no memorized-answer leakage. |
| 7 — UX & Gamification | NOT STARTED | 1–6 | Responsive, accessible, consistent approved town experience and meaningful learning feedback; no fake XP, false mastery or forced friction; physical iPhone/iPad and desktop checks, reduced motion, audio preferences and interruption recovery. |
| 8 — Learning Validation | NOT STARTED (measurement protocol below) | 1–7; baseline before later changes | Compare real unaided retention, discrimination, unseen-context comprehension and review burden with baseline; report sample sizes, time windows, uncertainty and trade-offs; no invented results. |

Dependencies are delivery gates, not instructions to rebuild existing approved features. Existing comparison, sentence, workload and identity work can be reused. Do not equate completion, self-reported recall or SRS tier with demonstrated mastery. Each phase closes only after acceptance evidence and recorded unresolved risk. Phase 2 implementation must not begin while Phase 1 critical safety issues remain.

## Phase 1 — Foundation evidence and work packages

### F1.0 — Baseline and prior release
- Initial development: 5a133a56e28b381a7d256e3485a3790a0e2e0eaf; main: 7283ad2d3a882f1a14ebddaaf8f4ce4a0ee5448e. GitHub compare: 58 ahead, 0 behind.
- Latest identified authorized Cloudflare publication pinned candidate ace40dbaa3ae4a91c44eb1776dd2c2cd01868dfa. Verify release run 49007564195: all seven required jobs success (build, extended-regression, button-browser, migration-rehearsal, standalone-qa, storage-scale, pwa-shell). Publish run 49007597510: qa + publish success, retained bindings/secrets checks and unauthenticated smoke success.
- Direct live URL fetch unavailable in this session; workflow evidence is not independent authenticated production verification. Sites/main reconciliation unresolved; do not assume main equals Cloudflare.
- Source documents fetched at initial pinned SHA: AGENTS, DESIGN_SYSTEM, GAMEPLAY_RULES, CONTENT_RULES, WORK_STATUS, CHANGELOG, README and workflow configuration. Current branch contains approved 15-lesson and relatedDue v2 work; do not reverse it.

### F1.1 — Progress/sync/account/transfer
Status: FIXED / isolated regression and targeted quick QA verified on 8bfb741be99f936c0d660c4ef21a628fe9e2c9a5.
- Confirmed race: public/cloud-save.js computed latest and received before awaiting pending metadata cleanup; user activity during the await was overwritten by install. Move final snapshot after await and fence changed reset epoch/active owner before install. No changes to merge rules, storage schema, SRS or server.
- Isolated execution of actual old/patched sync and merge source with mocked storage/network/metadata: progress synthetic xp 25 -> 27 (expected 27), external reset 25 -> retained 15, account switch 25 -> retained 15. All three expected outcomes verified for patch; synthetic xp is a fixture, not learner metrics.
- Runtime commit 2f8c6be63bd27a96931f5661e2495b24f2bedbbd, test a5311a928e34d131908101df12f2d522009f19c4, bootstrap cache 13ea553b866bb91c5012504a3d492824ed3b89a9. New tests/cloud-save.cjs cases; quick-check run 49017189101 SUCCESS on 8bfb741be99f936c0d660c4ef21a628fe9e2c9a5 (syntax and nine fast regression suites). Full/browser jobs intentionally skipped.
- Existing source/regression coverage: owner-scoped local save, CAS/revision/reset-epoch, 503 bounded recovery and receipt re-read, portable four-partition archive with version and size/markup validation, empty destination only, native file sharing initiated from tap with fallback link, sync before logout. Previous full QA included transfer browser tests and standalone auth/progress; real iOS file picker/share sheet, authenticated 503 behavior and two physical devices not confirmed.
- OPEN critical risk: legacy persist() and navPersist() catch errors (app.js/navigation.js); multiple partitions are written separately while Storage V2 remains disabled. Quota/write failure can leave partial checkpoint/reward state and permit further interaction. Confirmed in isolated runtime with fault injection: first book partition changed, second progress partition failed with QuotaExceededError, persist() returned without throwing. Not reproduced on physical device or production. Rehearse injected quota failure between partitions and recovery, verify no duplicate grading or false completion; design a fail-closed recovery within existing contract before approving Phase 1. Do not switch V2 on to bypass this.
- OPEN: historical public repository secret/artifact/license audit noted in WORK_STATUS; do not export real personal data for tests. Verify authenticated owner A/B sign-in/out, cross-tab reset, offline edits then online, concurrent edits, 503/401/409, lost response, failed local install, backup export/import round-trip and empty account restriction using synthetic accounts only. No production write tests on the learner account.

### F1.2 — Audio
Status: prior fixes and full QA verified at prior candidate; real audio acceptance UNVERIFIED.
- Historical issues: latency, silence, interrupted/repeated playback, overlap. Existing app.js/feedback.js audio lifecycle: timeout and eviction, native fallback, stale callback guards, gesture recovery, interruption cleanup, independent mixer levels, decoded PCM DC correction, headroom and music pause. Prior extended-regression passed speech-quality, audio-recovery, speech-playback, card-recordings and whole MP3 audit at candidate above.
- card-recordings tests catalog mapping, 214 radicals, polyphonic readings, whole-word fallback; PCM audit flags silence, peak, offset and low RMS. A file decoding or key match does not prove natural pronunciation or contextual tones.
- Exit: physical iPhone PWA/Safari, iPad Safari/PWA, desktop Chromium/Safari; cold/warm latency (report actual median/p95 and failures, proposed target to be calibrated), rapid taps, match auto/manual, background/foreground, lock/unlock, Bluetooth interruption, music/effects toggles/zero, repeated sessions; check single glyph (polyphones), whole compounds, neutral/sandhi tones and whole sentences by listening. No cutoff, unintended repeat, overlap, stale callback or silent deadlock; explicit retry on failure. Full auditory linguistic audit and timing measurement not executed here. Do not claim every recording pronounced correctly.

### F1.3 — PWA/session/cache
Status: BLOCKED for production offline claim.
- Actual index.html PWA_SHELL_ENABLED=false; cloud-save.js STORAGE_V2_GAMEPLAY_ENABLED=false. tests/pwa-shell-browser.py explicitly enables both in a test-only copy and uses synthetic guest server. Prior pwa-shell success proves gated prototype only, not current production offline reopen.
- Preserve gate and hosting. Audit production-like legacy authenticated cold reopen, warm reopen, offline launch and reconnection; cache version compatibility, service-worker activation/rollback and update while board active, no cached auth/progress responses. Physical Safari/iOS standalone, iPad and desktop. Offline acceptance requires safe identity, durable local restore and non-destructive update; if not feasible under current gate, report blocker and seek explicit approval for architectural change rather than enabling by default.

### F1.4 — Learning/checkpoints
Status: existing automated coverage verified on prior candidate; current full matrix UNVERIFIED.
- navigation.js captureBoard/savePlayState/restoreBoard and departure hooks persist selected tiles, order, assembly slots/pieces, pending reveal, grade and current board. navigation-flow and round-results cover partial flips, assembly/word input, match animation, completed result, dependency sequencing, mix/challenge and due reconciliation. WORK_STATUS also records isolated relatedDue v2 catalogue and handler simulations; not actual native device.
- Extend/execute matrix for every reachable activity/format: lesson, mixed, cumulative, due, mistakes, manual and replay. Interrupt after first tap, wrong response, hint, correct before animation, partial assembly/word, last-card reveal, pending grade, completed board, next-board and final result. Close/switch route, kill/reopen, refresh, offline/reconnect and account/device switch. Assert exact board/order/selection, counters, no repeated audio/fanfare, no lost or duplicate SRS update. Mark each actual run environment and SHA. Bắt mạch is independent; do not add SRS.

### F1.5 — Data and identity
Status: structural catalogue integrity and six new isolated regression assertions verified; semantic and future-level scale acceptance UNVERIFIED.
- hsk-data.js holds lessons/card content, lesson-context key, component readings/uses, scene mappings, grammar structures, example annotations/sense links. Navigation builds prerequisite/session plans; app allData deduplicates cardId; legacy saves four named partitions with card/session snapshots. Frozen storage-legacy-catalog and storage-model-v2 define canonical kind IDs, versioned lesson keys, reviewed aliases, radical forms and registry conflicts. V2 registry regression asserts 15 lessons, frozen identity and distinctions for senses and left/right 阝. HSK1 full QA includes synthetic storage-scale at required scope; 10k WebKit reset remains unverified per AGENTS.
- Risks to test before HSK expansion: duplicate/ambiguous source IDs hidden by first-match dedupe, glyph vs sense/lesson identity, variant aliases (especially 阝), missing prerequisite/compound nodes, dangling examples, image/audio mapping, reordering lessons with saved board IDs, unknown future versions, import compatibility, size/performance and old-user preservation. Generate coverage and orphan/duplicate reports against actual full runtime datasets, not only literal initial array; distinguish intentional aliases. No DB change proposed as mandatory until evidence supports it. Any eventual schema/migration plan must include mapping, rollback, backup, capacity and user approval.

#### F1.5 batch evidence (2026-12-13)
- Executed 16 actual runtime sources with existing game-harness DOM/storage stubs, FSRS not invoked. 15 lessons; 653 HSK card records (178 word / 475 character), 641 distinct IDs; frozen registry exactly matches all 641 (no missing/obsolete IDs). 214 distinct radical IDs, 282 radical form mappings in frozen catalogue; 656 allData entries; 697 recording keys. No missing recording-key mapping across hskCards/allData/radicals (file availability/auditory quality not independently rechecked). 
- Ten repeated component IDs account for 12 extra contextual records: part-么, part-没, part-女, part-儿, part-子, part-今, part-天, part-饭, part-电, part-好. Context keys include glyph, ID, lesson and kind, no collisions. Not duplicate cards to delete: part-儿 and part-子 intentionally share legacy IDs across lexical and grammatical contexts; review separation of pedagogic sense vs historical acquisition ID in Phase 2, never silently remap SRS. 
- 483 sentence/corpus keys and 2,120 sense links, zero dangling target IDs; zero invalid lesson IDs, unknown radical references or assembly glyph references. Structural check only; does not prove linguistic correctness or complete media coverage. 
- Regression 2284830b8df9172cb4394b4a55aab1d489c89d27 extends existing tests/storage-model-v2.cjs. All six new assertions executed against real runtime sources in isolated V8 with stubs and passed. Full Node storage-model test, native browser and HSK2 scale not executed on this successor. No additional hosted QA triggered for this test/documentation batch.
- Legacy quota fault injection (actual persist() with mocked setItem) confirmed non-atomic two-partition write and suppressed exception. Critical OPEN, not fixed. No unsafe storage format rewrite or activation of gated Storage V2 in this batch. Require recovery/fault-injection validation across actions and sync before Phase 2 acceptance.

### Phase 1 exit ledger
- [x] Compare Git refs and verify previous publication/QA evidence.
- [x] Create master roadmap and define Phase 8 protocol.
- [x] Fix demonstrated sync cleanup race and execute isolated before/after scenarios.
- [x] Exact batch quick QA result: 49017189101 SUCCESS, only scoped quick suite.
- [ ] Close legacy write-failure atomicity/recovery risk.
- [ ] Validate live authenticated production without changing learner data; direct live/Sites provenance.
- [ ] Actual device audio and PWA/offline/update acceptance.
- [ ] Full current checkpoint matrix and cross-device/account/backup verification.
- [x] Baseline structural catalogue ID/lesson/radical/assembly/sentence link integrity checked and regression added.
- [ ] Complete semantic/context, remaining dataset relationship and future-level scale audit.
- [ ] Resolve/explicitly record outstanding blockers; no known critical unresolved loss/interruption defect. Phase 2 NOT READY.

## Phase 8 — measurement protocol (proposed, not results)
Freeze baseline before changing exercises/scheduling. Use consented or local opt-in actual learner observations only; no new telemetry or storage changes in Phase 1. Use level-matched held-out prompts, counterbalance variants, separate new from previously seen items, use same delay windows and scoring across comparisons. Record first response and hints, distinguish unavailable/abandoned from incorrect, report denominators and missingness, use stable item/sense IDs and test version; avoid collecting identity or free-text beyond purpose.
| Metric | Operational definition | Test design |
| --- | --- | --- |
| Unaided retention | First-attempt correct without image/pinyin/translation/hint that supplies target / eligible recall trials | Probe meaning from Hanzi and production from meaning separately; delayed 1/3/7/14 days; report sample sizes and per-delay accuracy, not completion or self-rated recall. |
| Shape discrimination | First-attempt correct target among visually confusable forms / eligible trials; also confusion counts by pair | No target glyph shown in prompt; include matched easy controls; separate from semantic/sound discrimination. |
| Novel-context comprehension | First-attempt correct interpretation of held-out sentences / eligible trials | New sentences composed of known vocabulary and grammar, not copied from practice; separate reading and listening, no premature translation. |
| Review burden | Actual review items, unique due targets, active minutes, backlog/overdue counts, abandon rate | Daily/weekly medians and distribution; count real boards and prerequisites; exclude background time with a declared rule; compare burden at matched retention, not simply fewer reviews. |
Predefine target improvement/noninferiority margins only after real baseline and feasible sample size, before intervention analysis; report uncertainty and any adverse effect. No fictional baseline, learning score, probability, streak or XP. Phase 8 is a validation of learning outcomes, not just a UI dashboard.
