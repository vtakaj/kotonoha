# Evidence: spec 096 the phrase set 体調が悪いとき, off, through database version 10; the 094 screen tests take the real install path

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required. `risk` in result.json flags the rule `src/storage/**` for `src/storage/database.ts`, `src/storage/database.test.ts`, `src/storage/phraseSetRepository.ts`, `src/storage/phraseSetRepository.test.ts` and `src/storage/phraseSets.ts`. Schema version 10 puts the set on every device, and that cannot be undone
- koba version: v0.11.0
- Date and time: 2026-12-21T14:19:42Z

Re-run after the spec was reopened (commit 5903af1); the implementation is unchanged since aa430b8 and the merge of origin/main (bdcae04).

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | `HEALTH_SET` is exactly change 1 | The test compares `HEALTH_SET` with `toEqual` against the 10 literal pairs, the id, the name and the tags. It also checks the exact keys of the set and of each phrase | met | `src/phraseSets/healthSet.test.ts` "the set is the set of issue 407…"; passed on re-run |
| AC-2 | Every pair is well formed; id and name are new | Kana or kanji, a Latin letter, trimming, no line breaks, no `...`/`…`/`~`/`〜`; id and name differ from default, chunks-1, the eight sets and `mine` | met | same file; passed |
| AC-3 | The only tag is 日常, a tag the sets already have | Tags equal `['日常']`, and 日常 is among the tags of the eight sets | met | same file; passed |
| AC-4 | No phrase repeats a phrase of the app | English normalized for case, punctuation and apostrophes, compared with the default set, the chunk set, `chunks.ts` examples and the eight sets; Japanese has no repeat; the ten are distinct on both sides | met | same file; passed |
| AC-5 | A new database gets the set, off, with its tag | Version 10; phrases in order with ja/en and no chunk; tag 日常; OFF rows `[...MORE_IDS, 'feeling-unwell']`; 175 rows; default set listed first | met | `src/storage/database.test.ts` "a new database gets 体調が悪いとき…"; passed |
| AC-6 | Version 9 to 10 adds the set and keeps every row | 9 → 10, earlier rows kept with the 10 new rows after them, OFF rows and tags kept plus the new ones, the set of one's own, the attempt. The version 9 state is built by deleting rows from a version 10 database (see Weak tests) | met | same describe; passed |
| AC-7 | A second prepare at 10 changes nothing; a removed set stays out | Rows, OFF rows and tags equal after a second prepare; after `remove`, count stays 0 and total is 165 | met | same describe; passed |
| AC-8 | Adding it is all or none | Failure injected at the `set_off` insert, the last step of `addMoreSets`; no phrase, OFF row or tag of the set is left | met | same describe; passed |
| AC-9 | `skipDefaultSet` does not get it | Version 10 with no phrases, OFF rows or tags | met | same describe; passed |
| AC-10 | `list` ends with 体調が悪いとき | 11 entries; ids 0–9 in order; entry 10 checked with `toEqual` on all its fields | met | `src/storage/phraseSetRepository.test.ts` "list gives 体調が悪いとき last…"; passed |
| AC-11 | Its phrases are off until turned on | Off ids equal the eight sets plus this one; after `setOn`, 71 are off; `setTags` works; native order matches the set | met | same describe; passed |
| AC-12 | `remove` and `add` put it back once | `add` called twice after `remove`: count 10, still off with tag 日常, 81 phrases off | met | same describe; passed |
| AC-13 | A set of one's own cannot take its name; an older one keeps it | `create` and `update` with the name throw `NameTakenError`; an older set of one's own keeps the name when its tags change | met | same describe; passed |
| AC-14 | On フレーズ集 (new install and upgrade from 9) it is listed, off, with size and tag; 日常 filter | Both tests check order prepositions < feeling-unwell < mine, the name, 「10フレーズ」, tag 日常, switch unchecked, dashed style, mask, and the exact ids shown by the 日常 filter. The upgrade test runs `prepareDatabase` on a version 9 database | met | `src/App.test.tsx` describe "the sets of spec 096", two tests; passed |
| AC-15 | Turned on, it takes `sticker2` and is practised | `palette.sticker2`, not dashed, mask gone, the eight sets stay masked, 「10問 練習する」; before turning on, 練習する is absent | met | same describe; passed |
| AC-16 | Its contents list the 10 phrases in order | Native texts of the contents equal `HEALTH_SET` in order | met | same describe; passed |
| AC-17 | The 094 screen tests use the real install path | `grep "const newInstall = bothSetsDatabase"` prints 1 line (7200); `grep addMoreSets src/App.test.tsx` prints nothing | met | the verifier ran both greps |
| AC-18 | The 会議 filter is checked by id | `left.map(testID)` equals `['set-default','set-run-meetings','set-ask-and-check','set-give-opinions']`, besides the length of 4 | met | diff of `src/App.test.tsx`; passed |
| AC-19 | Existing tests change only as listed | Every hunk of `git diff origin/main...HEAD` in the four test files maps to a test or helper named in the spec's list, a new describe at the end of its file, or the new file; only the stated values change; no test removed or renamed | met | the verifier mapped each hunk in `database.test.ts` to its test name |
| AC-20 | The eight sets and existing phrases do not change | `git diff --stat origin/main...HEAD -- …` prints nothing | met | the verifier ran it |
| AC-21 | Decision 004 has the row of version 10 | `^\| 10 \| 096` counts 1 in each file; the two "Accepted" phrases count 1 each; row text matches the spec | met | the verifier ran the greps |
| AC-22 | Version 10 | `SCHEMA_VERSION = 10` at line 10; `PRAGMA user_version = 10` counts 1 | met | the verifier ran the greps |
| AC-23 | Nothing else changes | `git diff --name-only origin/main...HEAD` lists only files in Scope and files under `.koba/evidence/096/` | met | the verifier ran it |
| AC-24 | The checks pass | lint, type check and 621 of 621 tests passed; re-run by the verifier: lint exit 0, typecheck exit 0, Jest 37 suites and 621 tests passed | met | `.koba/evidence/096/verify.log` (head 5903af1), the verifier's re-run |

## Files touched

- Added: `src/phraseSets/healthSet.ts`, `src/phraseSets/healthSet.test.ts`
- Changed: `src/storage/database.ts`, `src/storage/database.test.ts`, `src/storage/phraseSets.ts`, `src/storage/phraseSetRepository.ts`, `src/storage/phraseSetRepository.test.ts`, `src/PhraseSets.tsx`, `src/App.test.tsx`, `docs/decisions/004-data-on-device.md`, `docs/decisions/004-data-on-device.ja.md`
- Deleted: none
- Changes not in the spec: no
- Changes to tests or verification settings: no change to `.koba/verify.sh`, `.koba/config.json`, `.oxlintrc.json`, `package.json` or `tsconfig.json`; no test skipped or marked `.only`; existing tests change only by the values the spec lists

## Screenshots

None (E2E is off the gate; the screen is checked in unit tests).

## Verifier's findings

- Weak test: AC-6 (`src/storage/database.test.ts` "version 9 to 10 adds…") and AC-14 (`upgradedFromNine` in `src/App.test.tsx`) do not build a real version 9 database. They make a version 10 one and delete the new set's rows. If the version 9 and version 10 data differed in any other way, these tests would not notice. The spec allows this
- Weak test: AC-16 compares only the Japanese side of the contents list, not the English side
- Points that could not be checked from the evidence: none
- Conditional instructions in the spec: none. `.koba/log/` does not exist, so there are no run records, and none were required
- Conflicts with the project's testing rules: none (no E2E or screenshot asked; nothing time-dependent; no double press after removal; `render` is awaited)

## Things for a human to check

- The owner reads the 10 phrases of change 1, Japanese and English (`src/phraseSets/healthSet.ts`)
- On a 375 x 812 iPhone, the card 体調が悪いとき, the eleventh of the list, can be reached by scrolling and looks right off (dashed) and on (`sticker2`)
- Approve the irreversible change: schema version 10 puts the set on every device

## Follow-ups

- AC-6 and AC-14: in `src/storage/database.test.ts` ("version 9 to 10 adds 体調が悪いとき…") and in `upgradedFromNine` in `src/App.test.tsx`, build the version 9 database from the steps up to version 9, not by deleting the version 10 rows from a version 10 database.
- AC-16: in `src/App.test.tsx`, the test "the contents of 体調が悪いとき list its phrases in order" should also check the English side of each listed phrase.
