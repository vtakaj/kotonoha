# Evidence: spec 096 the phrase set 体調が悪いとき, off, through database version 10; the 094 screen tests take the real install path

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required. `risk` in result.json flags the rule `src/storage/**` for `src/storage/database.ts`, `src/storage/database.test.ts`, `src/storage/phraseSetRepository.ts`, `src/storage/phraseSetRepository.test.ts` and `src/storage/phraseSets.ts`. Schema version 10 puts the set on every device, and that cannot be undone
- koba version: v0.11.0
- Date and time: 2026-12-21T14:08:47Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | `HEALTH_SET` exactly as change 1 | `src/phraseSets/healthSet.ts` and the test "the set is the set of issue 407…" | met | `toEqual` against the 10 pairs copied from the spec table, with an exact key check on the set and on each phrase. The verifier compared the strings with the spec. The suite passed when it was re-run. |
| AC-2 | Pairs well formed; id and name are new | "every pair is well formed, and the id and name are new" | met | It checks for kana or kanji, a letter, no tab or newline, trimmed, and no `...` `…` `~` `〜`. The id and name are compared with default, chunks, the eight sets and `mine`. |
| AC-3 | Only tag is 日常, a tag that already exists | "the tag is a tag the sets of the app already have" | met | `toEqual(['日常'])`, and the tags of `MORE_SETS` contain 日常. |
| AC-4 | No repeat of an app phrase; the ten are distinct | "no phrase repeats a phrase of the app" | met | The English is normalised (case, punctuation, apostrophe) and compared with default, chunk set, `chunks.ts` examples and the eight sets. The Japanese is compared exactly. Both sides have 10 distinct entries. |
| AC-5 | New DB at v10, 10 phrases in order, ja/en, no chunk, tag, OFF row after the eight, 175 rows, default set first | database.test "a new database gets 体調が悪いとき…" | met | It checks version 10, the phrases in order, `chunkId` null, ja/en, the tag, `offRows == [...MORE_IDS,'feeling-unwell']`, 175 rows, and that the first 30 rows are `DEFAULT_SET`. |
| AC-6 | v9 to v10 keeps every row and adds only the set | "version 9 to 10 adds…" | met | The rows from before stay the same, in order. Only `feeling-unwell` rows come after them. OFF rows, tags, `phrase_sets` and attempts are kept. The v9 database is built by hand from a v10 one (see the verifier's findings). |
| AC-7 | A second prepare at v10 changes nothing; a removed set stays out | "a second prepare at version 10…" | met | Rows, OFF rows and tags are equal after the second prepare. After `remove`, a further prepare leaves count 0 and 165 rows. |
| AC-8 | Adding the set is all or none | "adding 体調が悪いとき is all or none" | met | A forced failure on the `set_off` insert leaves no phrase, OFF row or tag. |
| AC-9 | `skipDefaultSet` gives v10 and none of the set | "a new database that skips the default set does not get it" | met | Version 10; rows, OFF rows and tags of the set are empty. |
| AC-10 | `list` ends with the set: off, 10フレーズ, 日常 | phraseSetRepository.test (096) | met | Length 11, the first 10 ids in order, and an exact `toEqual` on `list[10]`. |
| AC-11 | Off until turned on (then 71 off); `setTags`; phrases in set order | "its phrases are off until the set is turned on" | met | It checks all of these. |
| AC-12 | `remove` and `add` put it back once, still off with its tag | "remove and add put it back once…" | met | `add` is called twice and the count is 10. The entry is `toEqual` off with 日常; 81 phrases are off. |
| AC-13 | A set of one's own cannot take the name; an older one keeps it | "a set of one's own cannot take its name…" | met | Both `create` and `update` throw `NameTakenError`. A row inserted earlier with that name keeps it when its tags are updated. |
| AC-14 | Screen order, name, size, tag, off (dashed, mask), 日常 filter; on a new install and after upgrade from v9 | App.test 096, two tests sharing `expectListedOff` | met | Order is prepositions < feeling-unwell < mine. Text, tag, `checked:false`, dashed style and mask are checked. The filter result is compared as an exact list of ids. The upgrade test goes from v9 to v10 through `prepareDatabase`. |
| AC-15 | Turned on: `sticker2`, no mask, home shows 「10問 練習する」 | "turned on, 体調が悪いとき takes its colour…" | met | It checks `backgroundColor === palette.sticker2`, not dashed, no mask, and the button by role and name. |
| AC-16 | Contents list in order | "the contents of 体調が悪いとき list its phrases in order" | met | `phrase-native` children are compared with `HEALTH_SET` natives. |
| AC-17 | 094 screen tests use the real install path | the two greps | met | `const newInstall = bothSetsDatabase` appears on 1 line (7199). The grep for `addMoreSets` in App.test.tsx prints nothing, so the condition holds trivially. `bothSetsDatabase` (line 1886) calls `prepareDatabase` on an empty DB. |
| AC-18 | The 会議 filter is checked by id | 094 test hunk | met | An exact list: `set-default`, `set-run-meetings`, `set-ask-and-check`, `set-give-opinions`. |
| AC-19 | Existing tests change only as listed | `git diff -U0` on the test files; each hunk matched to its enclosing test | met | Each hunk falls in a listed test, in the `expectNewPatternsAdded` helper, in the imports or `ALL_SETS`, or in the 094 consts `APP_IDS`/`HEALTH_INFO`. The rest are new describes at the end of files, or the new `healthSet.test.ts`. No test was removed or renamed. |
| AC-20 | The eight sets and existing phrases do not change | the `git diff --stat` command | met | It printed nothing. |
| AC-21 | Decision 004 has the v10 row | the four greps | met | Each printed 1. |
| AC-22 | Version 10 | the greps | met | `10:export const SCHEMA_VERSION = 10;`, and the count is 1. |
| AC-23 | Nothing else changes | `git diff --name-only origin/main...HEAD` | met | It lists the 11 Scope files only. The spec and work item are already on origin/main (merge base 4ec7a1b). |
| AC-24 | Checks pass | `verify.log`, `result.json` (ok, exit 0, head aa430b8, no uncommitted changes); the verifier re-ran `.koba/verify.sh` | met | Lint and typecheck passed (`set -e`), and 621 of 621 tests passed, matching the prototype figure in the spec. The "trust settings of system certificate" lines in the re-run are sandbox noise, not failures. |

## Files touched

- Added: `src/phraseSets/healthSet.ts`, `src/phraseSets/healthSet.test.ts`
- Changed: `docs/decisions/004-data-on-device.md`, `docs/decisions/004-data-on-device.ja.md`, `src/App.test.tsx`, `src/PhraseSets.tsx`, `src/storage/database.ts`, `src/storage/database.test.ts`, `src/storage/phraseSetRepository.ts`, `src/storage/phraseSetRepository.test.ts`, `src/storage/phraseSets.ts`
- Deleted: none
- Changes not in the spec: no
- Changes to tests or verification settings: tests changed only as the spec lists (AC-19); `.koba/verify.sh`, `.koba/config.json`, the lint and tsconfig settings and `package.json` are unchanged. No assertion was loosened: the 会議 filter check is stricter than before (ids, not only a count)

## Screenshots

None. E2E is off the gate, and the spec asks for no screenshot.

## Verifier's findings

- Weak test, AC-6 and AC-14 (upgrade path): the "version 9" database is built by preparing a v10 DB, deleting the `feeling-unwell` rows and setting `user_version = 9`. It is not a database made by the v9 code. This is acceptable because v10 changes no table, but it would not catch a difference between real v9 data and what is deleted. The same applies to `databaseWithHealth` in `src/storage/phraseSetRepository.test.ts`.
- Weak test, AC-17: the `addMoreSets` part is met only because App.test.tsx no longer calls `addMoreSets` at all. It matches the wording but checks nothing positive.
- Weak test, AC-1: the expected table is a copy of the spec, which is the right source, but it is the same literal as the implementation.
- Could not be checked: what the screen looks like on a real 375 x 812 device (scrolling to the eleventh card, dashed and coloured look). There is no screenshot; left to `human_check`.
- Could not be checked: E2E flows were not run (off the gate). The spec expects no flow to change.
- Conditional instructions: none that branch. "Checked before writing; none dropped" took the branch where all ten phrases are kept, and AC-4 now checks that with a test. No record in `.koba/log/` was required.
- Conflicts with the project's testing rules: none found.

## Things for a human to check

- The owner reads the 10 phrases of change 1 (Japanese and English) in `src/phraseSets/healthSet.ts`.
- On a 375 x 812 iPhone, the card 体調が悪いとき, the eleventh of the list, can be reached by scrolling and looks right off (dashed) and on (its colour, `sticker2`).
- The change is irreversible: schema version 10 puts the set on every device. `result.json` flags `src/storage/**` for review by a person.

## Follow-ups

- AC-6/AC-14: in `src/storage/database.test.ts` ("version 9 to 10 adds…") and `src/App.test.tsx` (`upgradedFromNine`), build the v9 database from the v9 steps rather than by deleting the v10 rows from a v10 database. That would catch a real difference between v9 and v10 data.
