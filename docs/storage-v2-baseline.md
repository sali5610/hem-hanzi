# Storage V2 Phase 0 — baseline (2026-12-07)
Inspected development 52b3933593d77cf56363928c2b09b1f4bf347cb2; architecture decision 4253806b8ba7592ecebbce782e6420285a643ef9 plus concurrent sense-linked listening commit. No live records read.

## Inventory and dependencies
| Legacy location | Data / dependency | V2 target |
|---|---|---|
| hanzi-garden-v1 | book keyed by cardId (senseId or glyph); reward/rank/counters/dates, embedded card context, memoryAlgorithm, memoryLegacyDue, memorySrs by skill with checkpoint and up to eight observations | card, skill, review records; preserve all existing data |
| hanzi-garden-progress-v2 | stage completion/current, route version, sound/autoDetail, match/structure mode, faceDown and legacy fields | progress/preferences |
| hanzi-match-hsk-v1 | numeric lesson current/selected/done, mode, withPrevious | curriculum metadata and lesson progress |
| hanzi-match-navigation-v1 | version, coverage, sessions, lastSession, unlocked, streetStamps, componentPractice, usageMisses; session pools/plans, boards, overrides, pending grade, skill answers/failures, archived snapshots | lesson, session, board, practice records; frozen snapshots retained |
| scoped baseline/pending | IndexedDB hanzi-sync-metadata; pending id plus local save, baseline snapshot; migrated from localStorage | durable outbox / sync metadata |
| localStorage | hanzi-active-player, hanzi-device, legacy import flag, scoped reset-epoch, lane-audio and volume preferences | small metadata/preferences, migration source |
| D1 player_saves | owner PK, revision, payload JSON/gzip, mutation JSON device receipts + reset epoch | additive owner-scoped records, receipts and change tracking |

cloud-save.js authenticates and hydrates before loading gameplay scripts. gameStorage synchronous calls from app.js persist, hsk.js lessonSaved and navigation.js navPersist/savePlayState are coupling points; save-merge.js performs whole-save three-way merge and special memory/session reconciliation. API route uses authenticated owner, revision CAS, epoch and same-origin mutation checks. Codec protects stored 1.9 MB and decoded 12 MB caps. No changes to those runtime contracts in this phase.
FSRS gate false, 90% target, four skills, existing replay and compaction; Bắt mạch practice-only. Current IDs include lesson suffixes and contextual part IDs; radical variants use radicalByForm, ambiguous 阝 needs context. Preserve old keys rather than guessing equivalence by glyph.
CI #107 success: 854 cards / 30 sessions / 110 boards; 3,042,111 raw bytes / 281,082 experimental compressed bytes. #108 failed; #109 cancelled, build stopped at numeric named Worker export; #110 build fails at direct-render listening fixture, browser job passes. Fix fixture visibility and inline Worker entrypoint exports without weakening assertions. New CI not yet verified.

## Gates
- Baseline: existing regressions and build green on exact HEAD; actual device QA remains separate.
- Phase 1: explicit reviewed global IDs/aliases, every HSK1 ID mapped or preserved as unresolved, no automatic merging of distinct senses; namespaced lesson IDs; lossless JSON round-trip of real synthetic full fixture including unknown fields, empty/absent fields, pending and reset metadata.
- Subsequent phases: additive local-only D1, resumable migration/checksum and compatible rollback, IndexedDB transaction + outbox, incremental sync, then activation and stress/device QA. No production changes. Static catalog not replicated for new records except frozen historical fields necessary for exact restoration.
