# Đọc ngoài hẻm · 6.1

Review the generated HTML outside public/. Three answers per suggested round. Try a location, swap the destination after answering, then open one reading hint. Opening analysis before answering excludes that response from independent and assisted scores. Only first answers count. Reopening or swapping does not reset them. No writes to the learner account.

## Evidence and limits

- 新HSK教程1, usage notes and contents (PDF 8, 13–15), plus the existing lesson patterns. Lonsdale actions 2, 3, 7 inform intent-based choices, limited slot swaps and direct mapping to clocks, objects and signs.
- 15 lessons, 653 card rows including component/context variants, 45 dialogue and 40 grammar groups, 314 group example rows. 121 sentence structures, 14 phrase structures and 4 expressions. 317 rendered examples, 316 shared annotation keys. 483 targeting keys and 82 extra rows. 142 usage groups and 350 questions. Counts overlap. Structural inventory only, not a linguistic or recording sign-off.
- Eight scenes, five everyday formats simulated as cards. Three alternate readings for time, relatives and destinations. Two phrases, one fixed reply, one inference example. No unrestricted substitution. 女 and 马 are clues, not proof. Local Mandarin synthesis only when available. No audio sign-off.
- Node tests cover exact strings, card membership, hidden translations, annotation rendering, hint separation and idempotent scoring. Browser test requires Playwright Chromium, unavailable locally.

## Before Phase 7

Await UX approval first. Connect to actual learned senses and pattern evidence, exclude prior exposure across all data sources, choose a single unseen target for inference, and suppress unavailable prompts. Keep Phase 1–5 card prerequisites, context artwork, recall evidence, save/recovery and scheduler gates intact. Validate distractors, audio, mobile layouts and optional entry with real devices. Review privacy and storage before persisting separate transfer evidence. Compare first-exposure independent accuracy and assisted share across matched difficulty over time. No effectiveness claim or Phase 7 readiness yet.

## 6.2 · Approved integration and Phase 7 handoff

The original generator above is a historical preview. The live implementation is in public/navigation.js and public/town-theme.css. Use node tests/transfer.cjs with the production legacy-storage harness. Do not copy preview data over the runtime.

- Three entrances share a native dialog, with no new route or game prerequisite. The cabinet covers studied lessons. Lesson and finish entries cap lesson number and prefer the current lesson, with earlier eligible material as fallback. Finishing offers up to three optional prompts. The additional button is absent when nothing qualifies.
- Eligibility requires a studied source lesson (activity evidence is a proxy for pattern exposure), reviewed sense IDs and seen or clean-round evidence. A single specified unknown word is allowed only for inference. No card is awarded. Reuse source token positions, contextual lexical tags and six independent roles. The source annotation for 请 remains distinct from its dictionary category. Limited slot alternatives are curated, not open text generation.
- Exactly 24 generated strings absent as literal substrings of hsk-data.js and context-data.js after final punctuation removal. This does not establish global novelty. Other exercises reuse 2 phrases, 1 fixed exchange and 3 inference contexts. 5 everyday formats are simulated with CSS and text. Audio follows speak(), as in pattern examples. Audio requests count conservatively as support except synchronous mute. No acoustic or device certification.
- Browser-local reading-v1 under active player and reset epoch. One bounded entry per sentence with first-attempt hints, outcome, exposure, last attempt and counters. A skipped or dismissed exposure cannot later become a first unaided success. Pre-answer analysis is excluded from scoring. No server sync, cross-device deduplication, export or migration. An epoch change hides old evidence without physically purging old keys. Quota failure leaves grading available with a warning. Does not alter the four synchronized save keys, FSRS, deadlines, tier or unlock logic.
- A weak pattern prioritizes unseen eligible siblings. Read-only memory disclosure summarizes first encounters containing the selected sense, without assigning a sentence error to each word. For Phase 7 compare independent first-exposure accuracy and assisted share on matched difficulty. Keep repetitions, skipped items, prior analysis and inference apart. Do not infer a learning effect from synthetic checks.
- Pending real device checks include iPhone PWA layout, back/close and audio, end-of-lesson and existing challenge actions, possible stale caches, sparse account and quota behavior. Verify hearing, pinyin, distractors and semantic fit before broadening. A larger corpus and explicit pattern-read events would improve measurement. No production activation or Phase 7 acceptance claimed.

## 6.2 · Content review and browser acceptance (2026-12-18)

- Reviewed all 30 items. Fixed the 要 glossary in lesson-11 plan sentences (now 要-11 "muốn, định làm", previously the ordering sense) and the 你不认识我 translation. tests/transfer.cjs now runs in prebuild and asserts both.
- tests/transfer-browser.py drives the real dialog from all three entrances in Chromium and WebKit at 320–1440 px: layout fit, hints, muted audio, answer lock, report, close paths and stacking above the results dialog, with no learning-data writes.
- Still requires a physical iPhone PWA pass and native listening. Content review is by maintainer, not a native-speaker or recording sign-off.

## 6.2 · Bank expansion (2026-12-18)
134 items (from 30): every lesson has 6–12 own items built from its pattern examples, swaps limited to words from that lesson or earlier. 9 inference items with per-row target and clue. Missing glosses fall back to the exact card sense; 多→多-8, 和→和-9. Menu shows unread count per mode and an exhausted notice. Native-speaker review of the new items is still open.

## 6.2 · Shop priority groups (2026-12-18)
Shop entrance is a drawer (#review/reading) shaped like due review. Sentence score: last answer wrong = 100; else min(99, 30 + 30 unread / 15 last hinted + 39 × max word urgency (needsReview = 1, due = duePriority scale) − 20 if answered within 24 h). Groups of 6, 70% max + 30% mean, error groups first, prefer different pattern and scene. Local reading history only; no SRS writes.

## 6.2 · Sync and exposure (2026-12-19)
History in navigationData.reading (synced; legacy key migrated once). Exposure in navigationData.patternSeen with sources card < panel < audio; answers carry exposure. No eligibility gate.
