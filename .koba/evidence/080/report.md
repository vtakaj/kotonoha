# Evidence: spec 080 first-words mode

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required (`src/storage/settingsRepository.ts` and `src/storage/settingsRepository.test.ts` match the rule `src/storage/**`; the work adds a stored setting)
- koba version: v0.11.0
- Date and time: 2026-12-20T08:12:54Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | `firstWordCount` is restored with its spec 052 cases | `src/firstWords.ts` and `src/firstWords.test.ts` match commit `ad1d90b^` exactly. Both named tests are there and compare exact counts. | met | `git diff ad1d90b^ HEAD` on the two files shows no difference. The verifier re-ran the suite and it passes. `verify.log` reports 511/511. |
| AC-2 | `firstWordsOnly()` false except for `1`; `setFirstWordsOnly` writes `1` / `0` beside the delay | Both named tests exist. The first checks no row, `0`, `''`, `true`, `on`, `2` and `1`. The second checks the stored `'1'` and `'0'`, that the delay row stays at `5000`, and that there are exactly 2 rows. | met | `src/storage/settingsRepository.test.ts`. Re-run passes. |
| AC-3 | Only the first words flow in, then the marks can be used | Exact looks at 7000, 7480, 7719 and 7720 ms. Marks are not usable at 7719 ms and are usable at 7720 ms. No 「聞く」. Nothing changes 10000 ms later. | met | `src/Practice.test.tsx`, "only the first words flow in, then the marks can be used" |
| AC-4 | After 言えた the whole answer shows for 1500 ms, then the next phrase | `onMark('n','ok')` is called exactly once. Four words are shown, 「聞く」 is there, and neither mark is there. Still はじめまして at 1499 ms, then ありがとう with `hidden, hidden` at 1500 ms. | met | "after the mark the whole answer shows for 1500 ms, then the next phrase" |
| AC-5 | A missed phrase is judged on its first words again | After 言えなかった the same phrase comes back all hidden with the marks not usable. At 7720 ms it shows `shown, shown, shown, hidden` and the marks are usable. | met | "a phrase missed comes back and is judged on its first words again" |
| AC-6 | A tap on the card shows the first words only | A tap at 500 ms gives `shown, shown, shown, hidden` with the marks usable. It is unchanged 10 s later. | met | "a tap on the card shows the first words only" |
| AC-6b | A failed save keeps the first words; もう一度 saves and then shows the whole answer | After the reject: 「記録できませんでした」, the first three words shown, no 「聞く」, and nothing moves on after 5 s. After the もう一度 save: all four words show, and the next phrase comes at 1500 ms (the test checks 1499 and 1500). | met | "a failed save shows no whole answer, and もう一度 saves and then shows it" |
| AC-6c | A phrase said often waits its shorter time, then its first words | `delay-note` reads 「3秒に短縮」. All words hidden at 2999 ms. At 3720 ms `shown, shown, shown, hidden` with the marks usable. | met | "a phrase said often waits its shorter time, then its first words" |
| AC-7 | In pattern practice the first words are the opening of the pattern | The fixture `know1` is "Once we know the date, I'll let you know." with `KNOW_PATTERN`. After 3000 ms plus 7000 + 720 ms the looks are exactly 3 shown and 6 hidden, with the marks usable. | met | "in pattern practice the first words are the opening of the pattern" |
| AC-8 | The setting is chosen in the settings, kept, and given to practice | The label's style equals the delay label's; the order is `#delay-auto` < label < `judge-whole` < `judge-first` < note < `#app-version`; 「文ぜんぶ」 is checked by default; the note is `type.soft`; `expectEveryTextThemed`; choosing stores `['1']`; practice then shows 3 words and 1 hidden at 7720 ms with 言えた enabled. | met | `src/App.test.tsx`, "it is chosen in the settings, kept, and given to practice" |
| AC-9 | A stored `1` is read at the start | A stored `1` gives `checkedJudge()` equal to `['judge-first']`. | met | "a stored 1 is read at the start" |
| AC-9b | A failed save puts the stored choice back | The text is 「保存できませんでした」 in `type.soft`; it sits between `#judge-first` and `#app-version`; 「文ぜんぶ」 stays checked; nothing is stored (`[]`). A later save that works removes the message, checks 「ひと言目だけ」 and stores `['1']`. | met | "a failed save puts the stored choice back" |
| AC-9c | A choice made before the stored value is read wins | The read is held with a deferred promise, then 「文ぜんぶ」 is chosen, then the read is released. 「文ぜんぶ」 stays checked and `['0']` is stored. | met | "a choice made before the stored value is read wins" |
| AC-10 | Existing tests change only as listed | `git diff -U0 origin/main...HEAD -- ':(glob)src/**/*.test.ts*'` deletes only the two lines `toHaveLength(4)` and the list of four testIDs. The changes to the mock and the reset are additions, as the spec lists. | met | The verifier's own run of the diff |
| AC-11 | Nothing else changes | `git diff --name-only origin/main...HEAD` lists only the 9 files in scope. The spec and the work item are already on the base branch, and evidence is untracked. | met | The verifier's own run of the diff, and `result.json` `changed_files` |
| AC-12 | The checks pass | `verify.log` shows lint, the type check and the unit tests: 34 suites and 511 tests passed. `result.json` has `ok: true`, `exit_code: 0`, and `head` equal to HEAD `2d01c30`. The verifier re-ran lint, typecheck and the 4 suites this spec touches: 286/286 pass. | met | `.koba/evidence/080/verify.log`, `.koba/evidence/080/result.json` |

## Files touched

- Added: `src/firstWords.ts`, `src/firstWords.test.ts`
- Changed: `src/App.tsx`, `src/App.test.tsx`, `src/Practice.tsx`, `src/Practice.test.tsx`, `src/Settings.tsx`, `src/storage/settingsRepository.ts`, `src/storage/settingsRepository.test.ts`
- Changes not in the spec: no change in behaviour. One small difference in wording: the spec says the two new `let`s are reset "in the existing `beforeEach`"; they are reset in the existing `afterEach`, where the matching delay variables are reset. The effect is the same. The implementer also added one test no criterion asks for ("the timer of the whole answer is cleared when the view closes"; see below).
- Changes to tests or verification settings: `.koba/verify.sh`, `.koba/config.json` and the lint settings are unchanged. The only existing test changed is "the settings screen" (4 radios became 6), as the spec lists; its expectations got stricter.

## Screenshots

None. E2E is off the gate, and the spec asks for no screenshot.

## Verifier's findings

- Weak test: `src/Practice.test.tsx`, "the timer of the whole answer is cleared when the view closes" (no criterion asks for it). It checks only that `onMark` was called once and that `onClose` was not called after unmount. Neither would change if the timer were left running, so it does not check that the timer is cleared. The spec's own note says a test like this was tried and dropped. The clearing itself is done in the effect cleanup in `src/Practice.tsx` (`return () => clearTimeout(timer)`), confirmed by reading the code; no test checks it.
- Conditional instructions in the spec: only the ordering note "run after spec 077 is merged". The merge base is `0de64fd`, the merge of PR #327 (spec 077), so the condition holds.
- Conflicts with the project's testing rules: none (every `render` is awaited, no E2E or screenshot asked for, timing checked with fake timers, AC-10 uses the `:(glob)` pathspec, the changed existing test is named in the spec, no test presses a removed button twice).

## Things for a human to check

- From the spec's `human_check`: on a build after the merge, turn on 「ひと言目だけ」 in the settings, practise a few phrases of your own and of the chunk set, and check that the first words shown are the right part of each sentence, and that the 1.5 s of the whole answer after a mark is long enough to read.
- `result.json` flags this work for human review because it changes `src/storage/settingsRepository.ts` and its test.

## Follow-ups

- `src/Practice.test.tsx`, "the timer of the whole answer is cleared when the view closes": its assertions would pass even if the 1500 ms timer were not cleared. Either make it actually show the timer is cleared or remove it, as the spec 080 note recommends.
- `src/App.tsx`: in the `<Practice … />` line there is no space between `firstWordsOnly={firstWordsOnly}` and `phrases={selection}`. It compiles, but it should be formatted.
