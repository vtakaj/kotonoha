# Evidence: spec 157 question forms in 替えて言う, and five patterns that ask

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required — `src/storage/database.ts`, `src/storage/database.test.ts`, `src/storage/phraseSetRepository.test.ts`, `src/storage/phraseSets.ts`, `src/storage/testDatabase.ts` match the rule `src/storage/**`; database schema version 13 adds the 10 phrases of the five new patterns to existing databases (irreversible, as the spec says)
- koba version: v0.11.0-21-ge9d8deb
- Date and time: 2026-12-26T16:10:51Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/157-question-forms.patch`; patch ids compared by the verifier | met | The reverse apply succeeds. `git diff origin/main...HEAD -- src` and the patch give the same id, `3a076f9c21bb1b8cdf16744c48e78bbfd7be0afc`, the id the spec names |
| AC-2 | The 14 new tests pass | `ac2.txt`, and `npx jest -t "spec 157"` re-run by the verifier | met | Both say `Tests: 923 skipped, 14 passed, 937 total`, with no `●` lines. 14 test names end in "(spec 157)"; none use `.skip`, `.only` or `xit` |
| AC-3 | Without the changes to `database.ts`, `scenes.ts` and `swapCards.ts`, the expected tests fail and the evidence names them | `ac3.txt`, `ac3-full.txt` | met | `10 failed, 923 skipped, 4 passed`. The 10 failing names are those the spec asks for: 5 in `src/storage/database.test.ts` (not the `CHUNKS_ADDED_IN_V13` one), 2 in `src/App.test.tsx`, 1 each in `src/swapCards.test.ts` and `src/scenes.test.ts`, and "the 疑問形 swaps are the 20…". The appended patch-id line matches AC-1; `.bak/` is gone |
| AC-4 | Only files in Scope change | `git diff --name-only origin/main...HEAD`, `--stat` on protected paths | met | All 17 changed files are in Scope. The protected list (`src/Practice.tsx`, `src/App.tsx`, `src/sceneQuestions.ts`, `src/talkSteps.ts`, `src/todayPattern.ts`, `docs`, `e2e`, `package.json`, `package-lock.json`), plus `.koba`, `.oxlintrc*`, `jest*`, `tsconfig*`, shows no changes |
| AC-5 | The checks pass, with 14 more tests than main | `verify.log`, `baseline.txt` | met | `verify.log`: lint, type check and unit tests pass, `Tests: 937 passed, 937 total`. `baseline.txt`: `923 passed` on main 8976f82, so +14. `git diff 57fe7b6 origin/main -- src` is empty, so 923 is still the right base |

## Files touched

- Changed (17): `src/App.test.tsx`, `src/noticePlan.test.ts`, `src/phraseSets/chunkExamples.ts`, `src/phraseSets/chunkSet.ts`, `src/phraseSets/chunkSet.test.ts`, `src/phraseSets/chunkSwaps.ts`, `src/phraseSets/chunkSwaps.test.ts`, `src/practiceSelection.test.ts`, `src/scenes.ts`, `src/scenes.test.ts`, `src/storage/database.ts`, `src/storage/database.test.ts`, `src/storage/phraseSetRepository.test.ts`, `src/storage/phraseSets.ts`, `src/storage/testDatabase.ts`, `src/swapCards.ts`, `src/swapCards.test.ts`
- Changes not in the spec: no
- Changes to tests or verification settings: tests yes, as the spec names (14 new, 2 renamed, the changed ones listed in the spec). The `EXPECTED` list in `src/phraseSets/chunkSet.test.ts` gains the five rows of table B; the "every swap but a 疑問形 swap" test in `src/phraseSets/chunkSwaps.test.ts` skips `question` swaps, and the new test "only a 疑問形 swap leaves its pattern" covers that gap. Verification settings (`.koba/verify.sh`, `.koba/config.json`, lint, jest config, tsconfig): no

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests (none blocks the merge):
  - `src/App.test.tsx`, "練習する shows the 疑問形 card…" checks the label, the Japanese and the chip, but not the English answer ("Are you looking forward to the weekend?"); that answer is checked only in `src/swapCards.test.ts`
  - `src/phraseSets/chunkSwaps.test.ts`, "the five patterns of spec 157 have three swaps…" only checks that `CHUNK_EXAMPLES[id]` is defined, not its text. The text still matches table B because the patch id matches
- Points that could not be checked from the evidence:
  - Whether `npm install` was run (the spec forbids it). `package.json` and `package-lock.json` are unchanged
  - The `git status` check of AC-3 is meant after the evidence is committed; at the cross-check the evidence was still uncommitted, though nothing else in the tree had changed
- Conditional instructions in the spec:
  - "If the patch does not apply, stop and write a record": the patch applied (AC-1), so this branch was not taken; `.koba/log/` does not exist
  - "Do not run `npm install`": nothing shows it was run; dependency files unchanged
- Conflicts with the project's testing rules: none. The new App test presses 「言えた」 only after each re-render, so the `fireEvent` caveat does not apply; time-dependent behaviour uses `setNow` in unit tests

## Things for a human to check

- Read the 20 疑問形 swaps of table A and the five patterns of table B with their phrases, swaps and examples (Japanese and English)
- On the iOS simulator or a phone, with the chunk set on:
  1. In 練習する of a pattern of table A, the second card of 替えて言う is labelled 「替えて言う・疑問形」, with the 型 chip, the Japanese question, and an answer that asks
  2. On 型をえらぶ, 会議で 10, 雑談で 5 and 旅行で 5; with 旅行で, 「Where is ~」 is practised last
  3. On フレーズ集, 型で言う shows 「37の型・74フレーズ」
  4. Whether what the spec's Decisions for a human leaves to the owner is acceptable: a 疑問形 card in place of the second swap, the 型 left by a question, the 20 patterns, the five patterns and their scenes, no question of 質問に答える for them, and today's pattern moving on the day of the update
- Today's pattern changes on every device on the day of the update (2026-07-01 moves from `feel-like` to `looking-forward-to`); the spec accepts this and the tests follow it
- Irreversible: database schema version 13 adds the 10 phrases to existing databases, and the app has no way to remove them later
- Human approval is required for the changes under `src/storage/` (rule `src/storage/**`)

## Follow-ups

- In `src/App.test.tsx`, "練習する shows the 疑問形 card of today's pattern second…": also check that the revealed English answer is "Are you looking forward to the weekend?".
- In `src/phraseSets/chunkSwaps.test.ts`, "the five patterns of spec 157 have three swaps of three kinds each…": compare the `CHUNK_EXAMPLES` text of the five patterns with table B instead of only checking it is defined.
