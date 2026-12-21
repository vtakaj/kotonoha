# Evidence: spec 094 eight more phrase sets, added off; the phrase sets scroll

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required (`src/storage/database.ts`, `src/storage/database.test.ts`, `src/storage/phraseSets.ts`, `src/storage/phraseSetRepository.ts`, `src/storage/phraseSetRepository.test.ts` match the rule `src/storage/**`: the database schema goes to version 9 and the eight sets are added on every device)
- koba version: v0.11.0
- Date and time: 2026-12-21T13:38:23Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | `MORE_SETS` is exactly change 1 | The test compares `MORE_SETS` with `toEqual` against all 71 pairs, ids, names and tags, written out by hand from the spec. It also checks the counts 9,7,10,9,8,9,9,10 and 71, and the exact keys of each set and each phrase. | met | `src/phraseSets/moreSets.test.ts`; the verifier's re-run passed; verify.log shows 600 passed |
| AC-2 | Every pair is well formed; ids new and unique, names unique | Checks for kana or kanji, a Latin letter, trimmed text, no tab or newline, and no `...`/`…`/`~`/`〜`. Checks the lowercase start and no full stop for 前置詞チャンク. Checks that ids and names are unique. | met | Same file. "New" ids are only checked against `default`, `chunks-1` and `mine`, which are the only other ids. |
| AC-3 | Every tag is ビジネス, 会議 or 日常, once per set | Every tag is one of ビジネス, 会議 or 日常, and no tag repeats within a set. | met | Same file |
| AC-4 | No phrase repeats a phrase of the app | English is normalised (case, punctuation, apostrophe kind) and compared with DEFAULT_SET, CHUNK_SET and `chunks.examples`. The 71 are unique in both languages. Japanese is checked against the app's Japanese. Nothing starts with one of the 9 left-out candidates. | met | Same file |
| AC-5 | A new database is at 9 with the eight sets, off, with tags | Version 9. Each set's phrases are in order, with chunkId NULL, ja/en and one shared createdAt. OFF rows equal the 8 ids exactly. Tags are checked for the 8 sets and for default/chunks-1. The first 30 listed phrases are DEFAULT_SET. | met | `src/storage/database.test.ts` "the sets of spec 094"; the code is in `src/storage/phraseSets.ts` `prepareDatabase` (`before < 9`, before the default set) |
| AC-6 | Version 8 to 9 adds them and keeps every row | A version 8 database with both sets, chunks-1 off, p1, s1 with a tag, and an attempt. After the step, the rows before are unchanged and come first, plus 71 more. OFF equals `['chunks-1', ...8]`. Other tags, `phrase_sets` and attempts are unchanged. | met | Same describe |
| AC-7 | A second prepare at 9 changes nothing; a set taken out stays out | A second prepare leaves rows, OFF and tags equal. After `remove('family')`, another prepare leaves count 0 and 156 rows. | met | Same describe |
| AC-8 | Adding them is all or none | The insert of the 3rd OFF row is made to fail, after the phrases and tags of 3 sets were written. Afterwards there are no phrases, no OFF rows, and only the old tags. | met | Same describe |
| AC-9 | `skipDefaultSet` gets none of them | `skipDefaultSet` gives version 9, no rows, no OFF rows and none of their tags. | met | Same describe |
| AC-10 | Repository behaviour of the eight sets | The five named tests exist and use exact `toEqual` checks on list, sizes, offPhraseIds (71 → 62), setTags, remove/add twice (count 8, still off, tags kept), NameTakenError on create and rename, and keeping an own name made before. | met | `src/storage/phraseSetRepository.test.ts`; `checkName` change in `src/storage/phraseSetRepository.ts` |
| AC-11 | フレーズ集 shows the eight after the two, off, in a scroll view | `sets-list` is an `RCTScrollView` without the tabbar. Card order is default, chunks-1, the eight, mine, then create. Each of the eight shows its name, size and tags, is unchecked, dashed and masked. The tag row is exact. 会議 narrows to 4 sets. | met | `src/App.test.tsx` "the sets of spec 094" |
| AC-12 | Turned on, a set takes its colour and is practised | With everything off there is no 練習する. Each of the eight takes `STICKERS[i]` when turned on, is not dashed and loses the mask. With only 家族と話す on, home shows "9問 練習する". | met | Same describe |
| AC-13 | Contents of 前置詞チャンク in order | The contents of 前置詞チャンク are compared in order with the 10 Japanese phrases. | met | Same describe |
| AC-14 | Existing tests change only as listed | Every `-U0` hunk was mapped to the test around it. All hunks are in tests named in the spec's list, in the allowed lines outside a test (imports, `ALL_SETS`, the `expectNewPatternsAdded` helper), in new describes at the end of the three files, or in the new file. The only existing App test changed is the footer test. | met | `git diff -U0 origin/main...HEAD -- ':(glob)src/**/*.test.ts*'` |
| AC-15 | No existing phrase, pattern or scene changes | The command prints nothing. | met | `git diff --stat` |
| AC-16 | Decision 004 has the row of version 9 | All four greps print 1. | met | Ran them |
| AC-17 | Nothing else changes | The diff touches only the 12 files in Scope. The evidence folder is untracked. | met | `git diff --name-only origin/main...HEAD` |
| AC-18 | The checks pass | verify.log shows lint, type check and 36 suites / 600 tests passed at HEAD 6d970b5. The verifier's re-run of `npm run verify` gives the same, and the 18 new or changed tests pass. | met | `.koba/evidence/094/verify.log`, `result.json` |

## Files touched

- Added: `src/phraseSets/moreSets.ts`, `src/phraseSets/moreSets.test.ts`
- Changed: `src/App.tsx`, `src/App.test.tsx`, `src/PhraseSets.tsx`, `src/storage/database.ts`, `src/storage/database.test.ts`, `src/storage/phraseSets.ts`, `src/storage/phraseSetRepository.ts`, `src/storage/phraseSetRepository.test.ts`, `docs/decisions/004-data-on-device.md`, `docs/decisions/004-data-on-device.ja.md`
- Deleted: none
- Changes not in the spec: no
- Changes to tests or verification settings: tests yes (the existing tests the spec lists, plus new describes and the new file); verification settings no (`.koba/`, `package.json`, lint and TS config unchanged)

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests:
  - AC-11, AC-12, AC-13 (`src/App.test.tsx`, "the sets of spec 094"): the "new install" is built with `preparedDatabase()` plus a direct `addMoreSets(...)` call, not with `prepareDatabase`. So the screen tests do not use the real install path. That path is covered separately by AC-5 in `database.test.ts`, so this is minor.
  - AC-11: the 「会議」 narrowing counts 4 cards with a regex on testIDs, but checks only one of them by name (`set-run-meetings`).
- Points that could not be checked from the evidence: the appearance on a device, and the Maestro flows (`e2e/`), which were not run.
- Conditional instructions in the spec: none. The spec has no "if X cannot be done, do Y" instruction, and `.koba/log/` does not exist.
- Conflicts with the project's testing rules: none (no E2E or screenshot asked for; every changed existing test is named, as issue #174 requires; AC-14 uses the `':(glob)…'` pathspec).

## Things for a human to check

- From the spec's `human_check`:
  - The owner reads the 71 phrases of change 1 (Japanese and English), in particular the slots filled with an example and the three wordings asked about under Decisions.
  - On a 375 x 812 iPhone: the phrase sets now scroll, every card down to 自分のフレーズ and フレーズ集をつくる can be reached above the footer, and the eight cards look right off (dashed) and on (their colour).
- Two consequences that cannot be undone once shipped: schema version 9, and the eight sets on every device.
- The Maestro flows (`e2e/`) were not run. The spec expects them to be unchanged.

## Follow-ups

- `src/App.test.tsx` "the sets of spec 094": seed the "new install" through `prepareDatabase` rather than `preparedDatabase()` + `addMoreSets`, so the screen tests use the real install path.
- `src/App.test.tsx` "the phrase sets show the eight sets after the two…": check the 4 cards left after the 会議 filter by id (default, run-meetings, ask-and-check, give-opinions), not only their count.
