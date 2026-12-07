# Phase 8 integrated QA matrix

Reference CI #160 all five jobs success: actual game prerequisites, partial assembly and compound, reward/checkpoint and grade restore, active test-only adaptive FSRS through actual V2 API and local D1 on Chromium/WebKit, lost receipt, migration, owner/epoch isolation, guest claim, recovery, full synthetic scale. Phase 7 development benchmark accepted, first Chromium full import still 240s.

New test: authenticated existing device offline (API blocked only, static app shell provided), select tile, durable frozen outbox, reopen; second profile explicitly resets via actual reset route with test-only gate in local Miniflare; reject unconfirmed reset and old epoch mutation, fence live gameplay/action/writes while preserving old local copy, reload and verify new epoch and no old learning. Existing mock lifecycle tests and server reset suite remain. CI pending.

Remaining: actual iPhone and iPad installed PWA offline shell, audio and viewport, actual supported auth provider switching, explicit migration and backup/restore rehearsal, old cached legacy app negotiation, provider quota and full-import limits. Do not equate Playwright WebKit with physical iOS. No production reset, migration, deployment, flag activation or hosting change. Real-device execution requires a test environment/device; document separate evidence rather than claim PASS.


Phase 8b: CI #161 build, standalone-qa and button-browser completed success (including local/API offline reset E2E); extended and scale still running at observation. Add confirmed HTTP 401 to stale authenticated adapter fence (network TypeError remains offline), and same-browser synthetic identity switch A→B→A→guest test using real app, local D1, old durable outbox, account isolation and explicit sign-out. No real provider/device or production operations; regression CI pending.
