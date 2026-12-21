# Evidence: spec 094 eight more phrase sets, added off; the phrase sets scroll

- Verification: passed (exit code 0 of koba-verify; lint, type check, 36 suites and 604 unit tests; E2E skipped, off the gate)
- Verifier's verdict: pass
- Human approval: required (`src/storage/database.ts`, `src/storage/database.test.ts`, `src/storage/phraseSets.ts`, `src/storage/phraseSetRepository.ts`, `src/storage/phraseSetRepository.test.ts` match the rule `src/storage/**`: the database schema goes to version 9 and the eight sets are added on every device)
- koba version: v0.11.0
- Date and time: 2026-12-21T13:43:39Z (re-run after merging origin/main, spec 093, into the branch)

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | `MORE_SETS` is exactly change 1 | `src/phraseSets/moreSets.test.ts`, "the eight sets are the sets of issues 397 to 404, in order" | met | Compares `MORE_SETS` with `toEqual` against an `EXPECTED` table typed out from the spec, not derived from the implementation. Also checks the counts `[9,7,10,9,8,9,9,10]`, the total of 71, and the exact keys of each set and phrase. The verifier checked the table against change 1 by eye and found no differences. |
| AC-2 | Every pair is well formed; ids new and unique, names unique | same file, "every pair of the eight sets is well formed, with its slot filled" | met | Checks kana/kanji, a letter, trimmed text, no tab or newline, and no `...`/`…`/`~`/`〜`. For 前置詞チャンク it checks a small first letter and no full stop. Also checks that the ids are unique and not `default`/`chunks-1`/`mine`, and that the names are unique. |
| AC-3 | Every tag is ビジネス, 会議 or 日常, once per set | same file, "the tags are tags the sets of the app already have" | met | Every tag is one of ビジネス/会議/日常, with no repeats inside a set. |
| AC-4 | No phrase repeats a phrase of the app | same file, "no phrase of the eight sets repeats a phrase of the app" | met | Normalised English compared against 会議のひとこと, 型で言う and the examples in `chunks.ts`. Checks 71 unique English and 71 unique Japanese phrases, Japanese against the app's phrases, and the 9 left-out stems with `startsWith`. |
| AC-5 | A new database is at 9 with the eight sets, off, with tags; default listed first | `src/storage/database.test.ts`, "the sets of spec 094", "a new database gets the eight sets, off, with their tags" | met | Checks version 9, the phrases of each set in order, tags, one shared `createdAt`, `set_off` equal to the eight ids (so default and chunks-1 are on), the tags of default and chunks-1, 165 rows, and the default set's 30 phrases listed first. |
| AC-6 | Version 8 to 9 keeps every row and adds the sets | same describe, "version 8 to 9 adds the eight sets, off, and keeps every row" | met | The v8 database has both sets, chunks-1 off, p1, s1 with a tag, and an attempt. After the step, the earlier rows are an unchanged prefix followed by 71 more, `set_off` is `['chunks-1', ...MORE_IDS]`, the tags of the other sets are unchanged, and `phrase_sets` and the attempts are kept. |
| AC-7 | A second prepare changes nothing; a set taken out stays out | same describe, "a second prepare at version 9 adds nothing, and a set taken out stays out" | met | A second prepare leaves phrases, OFF rows and tags equal. After `remove('family')` and another prepare, the set has 0 rows and the database has 156. |
| AC-8 | Adding them is all or none | same describe, "adding the eight sets is all or none" | met | Fails on the 3rd `set_off` insert. Afterwards there are no phrases, no OFF rows, and only the v5 tags of default and chunks-1. |
| AC-9 | `skipDefaultSet` gets none of them | same describe, "a new database that skips the default set gets none of them" | met | With `skipDefaultSet`: no rows, no OFF rows, none of their tags. |
| AC-10 | The repository handles the eight sets | `src/storage/phraseSetRepository.test.ts`, "the sets of spec 094", all 5 tests named in the spec | met | Checks `list` exactly (the two sets on, then the eight off with sizes and tags), 71 `offPhraseIds` going to 62 after `setOn`, `setTags`, `remove` then `add` twice giving 8 rows that stay off with their tags, `NameTakenError` on create and rename, and that an existing own set named 家族と話す keeps its name when its tags change. |
| AC-11 | フレーズ集 shows the eight sets after the two, off, in a scroll view | `src/App.test.tsx`, "the sets of spec 094", "the phrase sets show the eight sets after the two, off, with their sizes and tags" | met | Checks that `sets-list` is an `RCTScrollView` with no tabbar inside, the card order default → chunks-1 → eight → mine → create, name, size, tags, the switch off, dashed style and mask, the four tag filters, and 「会議」 giving 4 cards. The 4-card check is weak (see Weak tests). |
| AC-12 | Turned on, a set takes its colour; 家族と話す alone gives 「9問」 | same describe, "turned on, a set takes its colour and its phrases are practised" | met | With all off, there is no 練習する. Each set turned on gets `STICKERS[i]` from the spec's list, is not dashed and has no mask, and gets the mask back when turned off. With only family on, the button reads 「9問 練習する」. |
| AC-13 | The contents of 前置詞チャンク list its 10 phrases in order | same describe, "the contents of one of them list its phrases in order" | met | The 10 natives of 前置詞チャンク match the spec's list exactly. |
| AC-14 | Existing tests change only as listed | `git diff -U0 origin/main...HEAD -- ':(glob)src/**/*.test.ts*'` | met | Every hunk in `database.test.ts` matched to its enclosing test, each a test or outside-test line the spec names. The `App.test.tsx` hunk is the named footer test plus a new describe at the end. `phraseSetRepository.test.ts` has only the two imports and a new describe at the end. The rest is the new `moreSets.test.ts`. |
| AC-15 | No existing phrase, pattern or scene changes | `git diff --stat ... defaultSet.ts chunkSet.ts chunks.ts scenes.ts theme.ts` | met | Prints nothing. |
| AC-16 | Decision 004 has the row of version 9 | The four greps | met | Each printed 1. |
| AC-17 | Nothing else changes | `git diff --name-only origin/main...HEAD` | met | Only files in Scope plus `.koba/evidence/094/*`. The spec and work item were already on main. The merge base is origin/main (0122501), so the changes from spec 093 that came in with the merge do not show. |
| AC-18 | The checks pass | `.koba/evidence/094/verify.log`, `result.json`, and the verifier's own re-run | met | The log shows lint, type check and unit tests passing, 36 suites and 604 tests (ok, exit 0, head fe28a69, nothing uncommitted). The verifier's re-run of lint, typecheck and jest on HEAD gave the same. The 17 tests of "spec 094" all pass. |

## Files touched

- `docs/decisions/004-data-on-device.md`, `docs/decisions/004-data-on-device.ja.md`
- `src/App.tsx`, `src/App.test.tsx`, `src/PhraseSets.tsx`
- `src/phraseSets/moreSets.ts`, `src/phraseSets/moreSets.test.ts` (new)
- `src/storage/database.ts`, `src/storage/database.test.ts`, `src/storage/phraseSets.ts`, `src/storage/phraseSetRepository.ts`, `src/storage/phraseSetRepository.test.ts`
- Changes not in the spec: no
- Changes to tests or verification settings: tests yes, only as the spec lists (AC-14); verification settings no (`.koba/verify.sh`, `.koba/config.json` and the lint settings did not change)

## Screenshots

None (E2E is off the gate; what the screen shows is checked in unit tests).

## Verifier's findings

- Weak tests:
  - AC-11, `src/App.test.tsx` › "the sets of spec 094" › "the phrase sets show the eight sets…": after pressing 「会議」, the test only counts 4 cards and checks that `set-run-meetings` is there. It does not check that the four are default, run-meetings, ask-and-check and give-opinions.
  - AC-11/12/13 (App tests): the "new install" is built with `preparedDatabase()` + `addMoreSets`, not `prepareDatabase`. In these tests the eight sets go in after the default set, which is the opposite of the real order. The ordering on a real new database is covered separately by AC-5 in `database.test.ts`.
- Points that could not be checked from the evidence: none. The Maestro flows were not run (not on the gate).
- Conditional instructions in the spec: none. The E2E note says the flows are not expected to change and are not run, which matches the project rule that E2E is off the gate.
- Conflicts with the project's testing rules: none. The switch presses in the AC-12 test act on a switch that stays mounted, so the `fireEvent` rule does not apply; the changed existing tests are listed in the spec (issue #174), and AC-14 uses the `:(glob)` pathspec (issue #171).

## Things for a human to check

- Read the 71 phrases (Japanese and English), in particular the slots filled with an example and the three wordings asked about under Decisions: 「その話は後でもいいですか」, 「今週中に」 and "Could you hold our luggage?"
- On a 375 x 812 iPhone: フレーズ集 scrolls; every card down to 自分のフレーズ and フレーズ集をつくる can be reached above the footer; the eight cards look right off (dashed) and on (their colour)
- Irreversible: schema version 9 puts the 71 phrases, their tags and OFF rows on every device
- The Maestro flows were not run (not on the gate)

## Follow-ups

- `src/App.test.tsx` › "the sets of spec 094" › "the phrase sets show the eight sets after the two…": check that the cards left by 「会議」 are exactly `default`, `run-meetings`, `ask-and-check` and `give-opinions`, not just that there are 4.
- `src/App.test.tsx` › "the sets of spec 094" (`newInstall`): build the new install the way `prepareDatabase` does, with the eight sets before the default set, instead of `preparedDatabase()` + `addMoreSets`.
