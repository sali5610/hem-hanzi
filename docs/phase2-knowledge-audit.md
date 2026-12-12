# Phase 2 — Knowledge Architecture: P2.0 read-only coverage audit
Date: 2026-12-13 (ICT). Baseline development: 007e49cbcf0924251a5ea8544a787b5fba70a292.
Status: Phase 2 implementation authorized as of 2026-12-13; the following P2.0–P2.2 records are historical audit-only evidence. User requested Phase 2; the roadmap explicitly retains the Foundation safety entry gate. No runtime, acquisition ID, curriculum, assets, feature flags, hosting, D1, or learner-state change. This is not Phase 2 acceptance.

## Evidence and method
- Source: user-attached scanned 新HSK教程1, FLTRP, 2026 January first edition, ISBN 978-7-5213-6774-4. Printed pages 1–121 (PDF pages 15–135), POS table and vocabulary index printed 122–128 (PDF 136–142). Manually inspected all lesson New Words and Proper Nouns lists, number tables p20–21, contents and grammar headings. Scope counts repeated senses by occurrence, not unique HSK syllabus words; no dialogue/exercise-only exhaustive token inventory. 万 is an upper-bound reference in number instruction, not treated as a new required card; no new SRS items.
- Evaluated actual public/hsk-data.js in isolated JS with no browser/storage access. Filter primary = !support && !supplemental; matched lesson+glyph multiplicity (including repeated 天/上). Explicit source spelling/reading/POS/meaning review is separate, not implied by glyph coverage. No full application or browser regression executed.
- Existing docs/etymology-review.json inspected: 298 inventory rows, 83 corrections, 135 learnerNoteSources. Its own scope says consistency checks are not new independent paleographic review. PREP 214 radical handout (3 pages) is a secondary lookup reference, not an etymology authority; 阝 on left/right maps to 阜/邑 respectively, and similar-looking 月/肉 must not be equated from appearance alone.
- Prior exact release candidate 4ea57c4c61b57a7444ce905d6a17702a38475b84 run 49039220101 7/7 SUCCESS is Phase 1 release evidence only, not this audit's runtime QA. Physical/authenticated devices, durable crash recovery, protected offline and actual learner baseline remain open.

## Batch coverage
| Lesson | Printed pages | Expected lexical occurrences | Primary rows | All rows | Missing expected | Extra primary |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| 1 | 1–4 | 13 | 13 | 33 | 0 | — |
| 2 | 5–9 | 15 | 15 | 38 | 0 | — |
| 3 | 10–17 | 22 | 22 | 39 | 0 | — |
| 4 | 18–26 | 35 | 35 | 49 | 0 | — |
| 5 | 27–34 | 22 | 22 | 45 | 0 | — |
| 6 | 35–44 | 23 | 23 | 55 | 0 | — |
| 7 | 45–53 | 27 | 28 | 40 | 0 | 班 |
| 8 | 54–60 | 24 | 24 | 44 | 0 | — |
| 9 | 61–69 | 23 | 23 | 39 | 0 | — |
| 10 | 70–77 | 23 | 23 | 45 | 0 | — |
| 11 | 78–85 | 25 | 25 | 47 | 0 | — |
| 12 | 86–94 | 24 | 24 | 37 | 0 | — |
| 13 | 95–102 | 20 | 20 | 47 | 0 | — |
| 14 | 103–111 | 28 | 28 | 52 | 0 | — |
| 15 | 112–121 | 20 | 20 | 43 | 0 | — |
| Total | | 344 | 345 | 653 | 0 | 1 |

Two additional non-support supplemental occurrences: 男朋友 in lesson 3 (textbook lesson 15), 又 in lesson 13 (existing supplemental item); 班 is retained as existing additional primary in lesson 7, relevant to 上班/下班. Do not delete or remap these. 306 support rows; 653/653 rows contain nonempty h/p/m/pos/category/bg. 270 distinct glyphs among character-kind rows; 641 unique cardId; 653 unique lessonCardContextKey. 85 pattern groups and 139 structures, including 40 grammar groups corresponding in scope to the contents. Exact semantic equivalence of grammar and sentence annotation remains unverified.

## Reproducibility
Read-only JS from repo root (Node):
```js
const fs = require('node:fs');
const {cards,lessons,cardId,lessonCardContextKey} = new Function(
  fs.readFileSync('public/hsk-data.js','utf8')+
  '\nreturn {cards:hskCards,lessons:hskLessons,cardId,lessonCardContextKey};'
)();
console.log(cards.length,new Set(cards.map(cardId)).size,new Set(cards.map(lessonCardContextKey)).size);
console.table(lessons.map(l=>({lesson:l.id,rows:cards.filter(c=>c.lesson===l.id).length,primary:cards.filter(c=>c.lesson===l.id&&!c.support&&!c.supplemental).length,groups:l.patternGroups.length,structures:l.patternGroups.reduce((n,g)=>n+g.structures.length,0)})));
```
Source list reference: printed New Words pages 1–3, 6–9, 11–14, 19–25 (+numbers 20–21), 28–32, 36–40, 46–51, 55–59, 62–66, 71–75, 79–83, 88–91, 97–100, 105–109, 113–117. Scope is presence only. No copied textbook dialogue or runtime reference dataset added.

## Findings and issue queue (not fixed)
P2-A01 — Source provenance: 264/270 glyphs occur in the etymology inventory, 211/270 have a key in corrections or learnerNoteSources, 78/270 in corrections. 59 lack an explicit reference in these two maps; this does not establish absence of evidence elsewhere. Six glyphs absent from inventory: 宀、囗、相、法、泰、安. Treat component-only forms as components, not forced lexical senses. All 83 correction entries have nonempty sources, but URLs not individually opened/validated here. Source status of each claim still requires independent review, including shape vs historical origin and disputed accounts.
P2-A02 — Shared acquisition identity: 10 repeated IDs (22 occurrences): part-么 (2), part-没 (2), part-女 (2), part-儿 (3), part-子 (3), part-今 (2), part-天 (2), part-饭 (2), part-电 (2), part-好 (2). part-儿 and part-子 mix lexical and grammatical functions; part-么/好 differ by host/context. Preserve legacy keys and histories, use context-level knowledge identities and typed relations only once approved by entry gate. Do not infer equivalent linguistic sense from same legacy ID.
P2-A03 — Textbook page provenance: lesson 3 metadata ends at printed p16/PDF30, omits recap p17/PDF31; lesson 6 ends p43/PDF57, omits recap p44/PDF58. Correct page metadata when runtime content editing is authorized. No lesson ID/order change.
P2-A04 — 杯 lesson 13: textbook list p99 marks noun, example uses 一杯 as a measure; app POS merges both into a sentence-length label and category measure. Model both uses explicitly and retain distinction between formal source POS and contextual lexical class/color. Do not change approved color for a measure context merely to match the word list.
P2-A05 — Contextual pronunciation: keep canonical standalone 子 zǐ and 儿 ér separate from zi in suffix and non-syllabic -r in 儿化. Verify actual audio and per-word readings, never overwrite base pinyin to fix a host word. Check 学生 across card and sentence (xuéshēng vs xuésheng in actual lesson 3 example); compare exact source/list and recording before changing.
P2-A06 — Media: prior docs/illustration-clarity-audit.md has historical visual findings, not a current all-art pass. No image bytes or actual audio audition in P2.0; no claims about anatomy/style/sound or replacement approval.
P2-A07 — Structural prerequisite/graph: Phase 1 reported 214 radical IDs, 282 forms, 483 sentence keys and 2120 sense links with no dangling IDs; these are historical baseline counts, not rerun here. Need exact runtime graph rebuild and audit of nested components, variants, positional roles, compound intermediates, example sense and all consumers.

## Next batch acceptance
P2.1 lessons 1–3 (50 expected /110 rows); P2.2 lessons 4–6 (80 /149); P2.3 lessons 7–9 (74 /123); P2.4 lessons 10–12 (72 /129); P2.5 lessons 13–15 (68 /142). For each review row: source/page, graphic decomposition incl. nested components, dictionary radical, semantic/phonetic role per host, source-backed etymology vs mnemonic and uncertainty, reading/actual spoken variants, Vietnamese and Sino-Vietnamese, formal POS vs eight-color teaching category, word/intermediate/morpheme roles, example/sentence links and image/audio context. Count checked/fixed/unverified by field; pending art separate for approval.
P2.6 shared local knowledge projection: typed glyph/component/radical/variant/sense/word/occurrence/example edges with forward/reverse lookup from existing canonical sources, separate graphical composition vs semantic/phonetic relation; explicit aliases and position, no giant graph, no extra acquisition items. Read-only card exploration, compact existing card disclosure, no answer leak before reveal. No duplicate runtime dataset. Use compatibility adapters for existing cards, games, collection, Bắt mạch and learning materials. Check unchanged frozen legacy IDs, saved boards, all lesson pools, no new orphan/cycle in prerequisite graph, and graph relation validity; regression by group and exact SHA. No phase 3 handoff until gates, content review and actual tests complete.

P2.0 results: coverage/field-presence/identity-count checks completed in isolated JS, zero missing expected glyph occurrences, 7 issue groups recorded, 0 runtime fixes, 0 new learner items, 0 visual/audio acceptance. Phase 2 runtime NOT STARTED. Phase 3 NOT READY.

## P2.1 — Lessons 1–3 contextual audit (2026-12-13)
Base: d16c7ccb9ae1beeacf20d02c2edc2447c170a2c1. Audit-only; Foundation safety entry gate remains blocked. Textbook printed pp1–17 / PDF15–31. Inspected vocabulary lists pp1–3, 6–7, 9, 11, 13–14, grammar headings and examples; magnified p2 (学生 xuéshēng) and p3 (不客气 bú kèqi), p7 (对不起 duìbuqǐ, 没关系 méi guānxi, 没事 méishì) from original scan. Source supports lexical usage, not paleography or Sino-Vietnamese readings. No new runtime dataset.
- Actual public/hsk-data.js evaluated read-only: 110 rows / 110 distinct cardId / 110 distinct lessonCardContextKey; 50 textbook primary, 1 supplemental 男朋友, 59 support (43 marked wordComponent), 71 distinct character glyphs and 27 word rows. Reviewed all 50 primary meanings/readings/class labels against textbook tables and all 27 compoundStudyNotes entries. No missing compound note; contextual support labels reviewed as an initial pass. Not a complete dictionary/audio or etymology certification.
- Structural: all 43 wordComponent rows resolve exampleWord to a same-lesson host; 13 pattern groups, 19 structures, 43 example rows (10/16/17 by lesson), 43 annotation entries reconstruct their Hanzi exactly. 66 explicit cardSentenceTargets entries, 213 links, zero unknown targets against actual hskCards IDs. 14 supplemental sentence rows, 19 links: 4 target support:关系/support:客气 (not direct hskCards IDs); these require runtime intermediate-word resolution, not automatically orphans. Existing grammar scope matches 1 basic order + 3 lesson-3 points; no new grammar group in lesson 1. Token reconstruction is not syntax validation.
- Etymology provenance: 53/71 glyphs referenced in correction or learnerNoteSources maps; 18/71 correction entries; 66/71 inventory match. 18 glyphs without explicit map reference: 好 您 你 我 是 人 什 名 口 水 木 很 生 同 见 王 高 作. 5 absent from inventory: 宀 囗 相 法 泰 (all five do have correction records; inventory absence alone does not mean etymology missing). No independent validation of linked paleographic sources in this batch. Hán Việt, all radical/assembly source trees, image bytes and pronunciation recordings remain unverified.

### Context findings / correction queue (not runtime fixes)
| ID | Context | Finding / proposed content treatment |
|---|---|---|
| P2.1-01 | 学生 / lesson 3 grammar example 他是学生 | Textbook p2 New Words and existing card use xuéshēng; this example uses xuésheng. Align written pedagogic pinyin with source unless separately documented spoken variant; check recorded sentence before changing audio. |
| P2.1-02 | part-起 / 对不起 | Card gloss describes rising/standing up, whereas compound note explicitly warns against compositional translation. Keep independent qǐ gloss separate; context panel should say fixed expression, not derive apology from standing up. Do not assign new historical origin. |
| P2.1-03 | part-对 / 对不起 | Card adjective and facing gloss diverge from compound note's directed-to-person role; mark bound/contextual role rather than importing the adjective 正确 from lesson 3. Exact historical analysis pending. |
| P2.1-04 | part-老 / 老师 | Noun label and reverential address gloss need distinction: 老 is a title-forming element in this established word, not an independent noun for an old person. Existing note correctly avoids inferring teacher age. |
| P2.1-05 | part-家 / 大家 | House/family card gloss is independent; existing compound note says 家 does not mean a private house here. Keep base glyph meaning but explain the collective pronoun as a lexicalized whole; do not invent literal derivation. |
| P2.1-06 | part-大 / 大家 | Physical size gloss is not the host's collective scope. Distinguish base adjective from contextual role; keep image for literal sense only if visual review supports it. |
| P2.1-07 | 女朋友 / 男朋友 | Current compound notes explicitly preserve 朋友 as a unit; actual primary 朋友-9 exists in lesson 9, not earlier primary list. Verify existing intermediate prerequisite resolver for lessons 3 and 15 rather than adding SRS card or moving curriculum. |
| P2.1-08 | part-识 / 认识; part-系 / 没关系; part-不 / 不客气 | Independent shí, xì, bù versus host neutral shi, xi, sandhi bú. Current word pinyin matches source; no base pinyin change. Explicit contextual pronunciation field/check needed, not a claim of incorrect audio. |
| P2.1-09 | 相 / 想, 国 / 國, 还 / 還, 这 / 這, 认 / 認, 识 / 識 | Existing correction records distinguish historical components and simplified shape; 相 is a whole phonetic in 想, not every nested piece automatically a phonetic. Do not infer modern assembly roles from historical etymology. Confirm external sources, and left/right and historical glyph relationships before implementation. |
| P2.1-10 | 口/囗 and 人/亻 | Distinct mouth/enclosure radicals and positional 人 variant; verify canonical radical/graphic mapping using attached PREP p1 and actual assembly runtime. Do not unify similar glyphs by appearance. |

Results: six directly observed contextual/written discrepancies (01–06); four further validation/architecture issues (07–10). All unresolved in runtime, none fixed under the entry gate. 43 annotation reconstruction checks, 43 host-resolution checks, 213 explicit sense links checked; additional intermediate target resolution pending. No browser, media audition, artwork review or hosted QA. P2.1 lexical/context initial audit complete, etymology/Sino-Vietnamese/visual/actual audio/graph acceptance incomplete. No change to IDs, SRS, data, assets, code or production. Next audit batch P2.2 (lessons 4–6); Phase 3 remains blocked.

## P2.2 — Lessons 4–6 contextual audit (2026-12-13)
Base: 8dc857451a00febd4288e1da9c4f92a3511592b3. Audit-only under blocked Foundation entry gate. Reopened exact attached 2026 新HSK教程1 PDF, rendered and visually inspected PDF32–58 (printed pp18–44), including new word lists pp19/22/25, 28/31/32, 36/38/40, number tables pp20–21, grammar pages and recap pp43–44. Magnified pp28/31 to confirm lexical class and readings. No external paleographic source independently checked.
- Actual hsk-data.js and compound-notes.js evaluated read-only. 149 rows: 80 primary (35/22/23 by lesson), 69 support, 65 wordComponent, 39 word rows, 94 distinct character glyphs, 140 distinct acquisition IDs, 149 distinct context keys. All 39 words have compound notes; reviewed their actual content and the 149 row gloss/reading/POS/category/host fields. All 65 wordComponent hosts resolve in same lesson. No missing primary glyph from P2.0 scope. All 19 pattern groups / 26 structures, 59 group example rows (20/18/21), 60 lexical annotation entries reconstruct exact Hanzi. 96 explicit sentence-map entries, 417 links, all target IDs found in hskCards. 14 extra sentence rows / 28 links; four occurrences of support:面条/support:出租 need runtime intermediate resolver validation, not automatically orphans.
- 67/94 glyphs have explicit etymology source-map references, 26/94 correction records, 93/94 inventory entries. 安 is absent from inventory; no conclusion of unsupported origin from inventory absence. Missing explicit map refs: 口 他 多 日 会 做 吃 坐 休 一 二 三 八 十 哥 今 下 班 好 看 喜 机 话 明 出 租 车. Cross-batch overlap expected; no adding these counts into a unique whole-course glyph count.
- Checked source distinction of date vs phone number 号, 些 vs 一些, 二 vs 两, family address and age, weekday/date order, noun predicate, 会/想, serial verbs and 怎么. Source p28 labels 号 and 日 m. (measure word), 月 n.; p31 labels 一些 num.-m., 面条儿 miàntiáor, 饺子 jiǎozi. Lesson 6 p36 labels 号 n. and explains 一 read yāo in phone numbers. Keep source POS separate from custom color. Printed p44 exists and remains outside current lesson 6 page metadata (known P2-A03).
### Findings and proposed corrections (not applied)
| ID | Context | Evidence / proposed disposition |
|---|---|---|
| P2.2-01 | 号, lesson 5 | Textbook p28 m.; actual card POS Danh từ thời gian, category time. Record formal measure-word class for date use; retain light blue time category by teaching context; keep lesson 6 noun sense separate. |
| P2.2-02 | 日, lesson 5 | Textbook p28 m.; app Danh từ thời gian. Separate formal class from temporal highlight; 月 n. in same source is not automatically the same POS. |
| P2.2-03 | 学生 in lesson 4 patterns | Five group example rows use xuésheng vs source lesson 1 xuéshēng and card spelling. Extend P2.1-01 to all examples/consumers, not a one-sentence patch. Spoken variant/audio still unverified. |
| P2.2-04 | 二 and 两 lesson 4 grammar note | Note calls 二十/十二 ordinary ordinal numbers (số thứ tự thông thường); they are cardinal numbers, not ordinals. Source p21 distinguishes ordinary number reading and 两 before measure words; distinguish ordinal 第二 separately. |
| P2.2-05 | part-好 / 好看, 好吃 | Two support glosses give whole-word sensory meaning to 好 alone (đẹp/ngon); compound notes correctly explain 好 + verb evaluates experience. Preserve independent hǎo, distinguish role from whole-word meaning, keep contextual illustrations pending approval. |
| P2.2-06 | part-包 / 包子 | Gloss gói implies action but POS noun. Review base action vs nominalized/bound element in established food name; do not turn 包子 into any wrapped item. |
| P2.2-07 | part-安 / 西安饭店 | Gloss combines independent peaceful sense and name; category noun and proper-name label reflect host, illustration key modern-approved-scene-peaceful reflects independent sense. Distinguish place-name role from literal meaning; image bytes not reviewed. Do not claim image defect until inspected. |
| P2.2-08 | part-明 / 明天 | Gloss sáng; kế tiếp and time-noun label combine base adjective/temporal modifier; explain the role in 明天 without declaring all 明 uses nouns or inferring historical origin. |
| P2.2-09 | 多少 / 少, 东西 / 东西 components, 非常 | Existing whole-word notes appropriately distinguish lexicalized meaning from individual characters. Check host role and neutral-tone pronunciation rather than importing literal gloss or asserting invented etymology. |
| P2.2-10 | 儿, 子, 一, 不, 息 and family reduplication | Preserve standalone readings and acquisition IDs; context-specific ér vs -r, zi suffix vs zǐ, yìxiē, phone yāo, bú huì, xiūxi and neutral second syllable in family names. Current compound spellings reviewed; actual audio not auditioned. |
| P2.2-11 | Intermediate compounds | 面条, 出租, 星期, 西安, 饭店: preserve reviewed hierarchical word boundaries and existing prerequisite/runtime resolution. Four support-target references need exact resolver check, no new SRS or moving lessons. |
| P2.2-12 | Graphic vs historical relations | Prioritize 女/马 in 妈, 女/未 in 妹, 亻/木 in 休, simplified forms 饣/食 and 车/車, plus nested components in 做/脑. These are candidate graphic/phonetic checks, not newly verified origin claims. Do not split into strokes or equate all graphic subparts to dictionary radicals. |
Results: five directly observed issue groups (01–05; 05 spans two contexts), seven further contextual/validation groups (06–12), plus known recap metadata issue. All recorded, zero runtime fixes. Hán Việt, independent etymology, artwork/anatomy, actual audio and full runtime graph/consumer regressions pending. No browser or hosted QA, new cards, source runtime edits, progress remapping, asset replacements or deployment. Next P2.3 lessons 7–9; Phase 3 not ready.

## Current authorization — 2026-12-13
2026-12-13 — User explicitly confirmed Phase 1 no longer blocks Phase 2. Foundation implementation is closed for roadmap sequencing; remaining physical-device, protected offline, durable-crash and provider acceptance gaps are tracked separately as unverified, not waived as PASS. Phase 2 content fixes, read-only knowledge projection, shared rendering and scoped regression may proceed on development. No permission to activate Storage V2/FSRS/PWA, migrate IDs or storage, change learner data, hosting/domain/database, merge or deploy. Historical blocked statements below are superseded for Phase 2 sequencing only. All recorded P2.1/P2.2 findings remain queued, not fixed by this documentation change. Continue audit and actual source fixes, scoped regression, and graph integration.
