# Evidence: spec 080 First-words mode — chosen in the settings, practice judges only the first words, and the whole answer follows the mark

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required (`src/storage/settingsRepository.ts` and `src/storage/settingsRepository.test.ts` match the rule `src/storage/**`)
- koba version: v0.11.0
- Date and time: 2026-12-20T08:28:30Z

This run reopened the spec after origin/main was merged into the branch (spec 081). The implementation from the previous run was kept; this run removed the weak test "the timer of the whole answer is cleared when the view closes" from `src/Practice.test.tsx` and fixed the spacing in the `<Practice … />` line of `src/App.tsx`, the two follow-ups of the previous run.

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | `firstWordCount` is restored with its spec 052 cases | Whether `firstWordCount` and its tests were restored | met | `git diff ad1d90b^ HEAD -- src/firstWords.ts src/firstWords.test.ts` is empty, so both files are word for word as before spec 058. Both named tests exist and pass when re-run. |
| AC-2 | `firstWordsOnly()` / `setFirstWordsOnly` | The two repository tests | met | They compare exact values: false with no row, false for `0`, empty, `true`, `on` and `2`, true for `1`. After the writes there are exactly 2 rows and the delay row keeps `5000`. Both pass on re-run. |
| AC-3 | Only the first words flow in, then the marks | "only the first words flow in, then the marks can be used" | met | It checks the exact word states at 7000, 7480, 7719 and 7720 ms, then 10000 ms later. It also checks that the marks are not usable at 7719 ms and are at 7720 ms, and that 「聞く」 is absent. Passes on re-run. |
| AC-4 | Whole answer for 1500 ms after 言えた | "after the mark the whole answer shows for 1500 ms, then the next phrase" | met | It checks `onMark('n','ok')` was called once, all four words shown, 「聞く」 there and no mark buttons. At 1499 ms it is still はじめまして; at 1500 ms it is ありがとう with both words hidden. Passes. |
| AC-5 | A missed phrase is judged on its first words again | "a phrase missed comes back and is judged on its first words again" | met | After `ng` and 1500 ms the phrase comes back with all words hidden and the marks not usable. After 7720 ms it shows `shown, shown, shown, hidden` and the marks are usable. Passes. |
| AC-6 | A tap on the card shows the first words only | "a tap on the card shows the first words only" | met | A tap at 500 ms gives `shown, shown, shown, hidden` with the marks usable, and this does not change 10000 ms later. Passes. |
| AC-6b | A failed save, then もう一度 | "a failed save shows no whole answer, and もう一度 saves and then shows it" | met | After the failure: 「記録できませんでした」, the first words only, no 「聞く」, unchanged after 5 s. After 「もう一度」 succeeds: all four words shown, and the next phrase at 1500 ms but not at 1499 ms. Passes. |
| AC-6c | A phrase said often waits its shorter time | "a phrase said often waits its shorter time, then its first words" | met | `delay-note` reads 「3秒に短縮」, all words are hidden at 2999 ms, and at 3720 ms it shows `shown×3, hidden` with the marks usable. Passes. |
| AC-7 | Pattern practice uses the opening of the pattern | "in pattern practice the first words are the opening of the pattern" | met | After the 3000 ms card and then 7720 ms: `['shown'×3, hidden×6]` (9 words), marks usable, no 「聞く」. Passes. |
| AC-8 | The setting on the settings screen, given to practice | "it is chosen in the settings, kept, and given to practice" | met | It checks the default 文ぜんぶ, the label style equal to the delay label's, the panel and radio styles, the `type.soft` line, the order (after `#delay-auto`, before `#app-version`), and that every text is themed. Choosing ひと言目だけ checks it and stores `['1']`. Practice then shows 3 words and keeps 1 hidden at 7720 ms. Passes. One gap in the marks check (see Weak tests). |
| AC-9 | A stored `1` is read at the start | "a stored 1 is read at the start" | met | With a row of `1` stored, `checkedJudge()` equals `['judge-first']`. Passes. |
| AC-9b | A failed save puts the stored choice back | "a failed save puts the stored choice back" | met | After the failure: 文ぜんぶ checked, nothing stored, `judge-save-failed` with 保存できませんでした in `type.soft`, placed between `judge-first` and the version. After a save that works, the message is gone, ひと言目だけ is checked and `1` is stored. Passes. |
| AC-9c | A choice made before the read wins | "a choice made before the stored value is read wins" | met | The test passes, and the guard is in `src/App.tsx` (`if (firstWordsChosen.current) return;`). However, the test does not exercise that guard (see Weak tests), so "met" rests on reading the code. |
| AC-10 | Existing tests change only as listed | `git diff -U0 origin/main...HEAD -- ':(glob)src/**/*.test.ts*'` | met | The only deleted lines are the two lines of "the settings screen" (`toHaveLength(4)` and the list of four testIDs). The other change to existing test code is additions only: the mock change listed in the spec, which adds `...repo` and the wrappers, and the resets in `afterEach`. |
| AC-11 | Nothing else changes | `git diff --name-only origin/main...HEAD` | met | It lists the 9 files in scope plus 6 files under `.koba/evidence/080/`. The spec and the work item are unchanged from origin/main. |
| AC-12 | The checks pass | `.koba/evidence/080/verify.log` and `result.json` | met | The log shows lint, type check and unit tests ran, with 34 suites and 512 tests passing. `result.json` has `ok: true`, `exit_code 0`, head `29adac9` (the current HEAD) and `uncommitted: []`. The verifier re-ran lint and the type check; both are clean. |

## Files touched

- `src/App.test.tsx`, `src/App.tsx`, `src/Practice.test.tsx`, `src/Practice.tsx`, `src/Settings.tsx`, `src/firstWords.test.ts`, `src/firstWords.ts`, `src/storage/settingsRepository.test.ts`, `src/storage/settingsRepository.ts` (changed_files in result.json), plus evidence under `.koba/evidence/080/`
- Changes not in the spec: no
- Changes to tests or verification settings: no change to `.koba/verify.sh`, `.koba/config.json`, lint settings, `package.json` or `tsconfig.json`. The only existing assertions changed are the two lines the spec names (4 radios became 6)

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests
  - **AC-9c** ("a choice made before the stored value is read wins", `src/App.test.tsx`): the mock waits for `read.promise` and only then calls `repo.firstWordsOnly()`. By that point the choice has already written `0` to the database, so the delayed read returns `false`. The result is 文ぜんぶ either way, which means the test would very likely still pass with the guard `firstWordsChosen` removed. Worked out by reading the code; a mutation run in a scratch copy was blocked by permissions.
  - **AC-8** (`src/App.test.tsx`): "the marks are usable" is checked only on 言えた (`disabled` is not true). 言えなかった is not checked.
  - **AC-12 / `verify.log`**: the log records counts only, not test names. The verifier confirmed by re-running that all 13 named tests exist and pass, and none is skipped.
- Points that could not be checked from the evidence: that the 1500 ms timer is cleared when the view closes (spec change 5) has no test; the spec says such a test was tried and dropped.
- Conditional instructions in the spec: "This spec is run after spec 077 is merged." The condition holds: origin/main already has `answerDelayFor` in `Practice.tsx` and `delay-auto` in Settings, and the new tests rely on both (AC-6c, and the order check in AC-8). No other conditional instruction; the spec asks for no record.
- Conflicts with the project's testing rules: none. No E2E or screenshot is asked for; time-dependent behaviour is checked with Jest fake timers; the second press of `judge-first` in AC-9b is on an element that is still mounted.

## Things for a human to check

- The spec's `human_check`: on a build after the merge, turn on ひと言目だけ in the settings and practise a few phrases of your own and of the chunk set. Check that the first words shown are the right part of each sentence, and that the 1.5 s of the whole answer after a mark is long enough to read.
- `result.json` flags `src/storage/**` for human review, because `settingsRepository.ts` and its test changed.

## Follow-ups

- AC-9c, `src/App.test.tsx` "a choice made before the stored value is read wins": the test would pass even without the `firstWordsChosen` guard, because the delayed read happens after `0` is written. Hold back the write as well (with `mockBeforeSetFirstWords`), or check the state before the save finishes, so that a stored `1` would win if the guard were missing.
- AC-8, `src/App.test.tsx` "it is chosen in the settings, kept, and given to practice": "marks usable" is asserted only for 言えた. Also check that 言えなかった is not disabled.
- Spec 080, `src/Practice.tsx` change 5: nothing tests that the 1500 ms timer of the whole answer is cleared when the view closes (the spec says this test was tried and dropped). Write a test that does not depend on how many timers the test library leaves.
