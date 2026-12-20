# Evidence: spec 058 the answer flows in one word at a time again, and the delay is 3, 5, 7 or 9 seconds (7 by default)

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required (`src/storage/settingsRepository.ts` and `src/storage/settingsRepository.test.ts` match the rule `src/storage/**`. The change only sets `DELAY_CHOICES` to `[3000, 5000, 7000, 9000]` and `DEFAULT_DELAY_MS` to 7000)
- koba version: v0.11.0
- Date and time: 2026-12-20T01:16:06Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | Phrase practice, default delay: words flow in one at a time from 7000 ms, 240 ms apart | `src/Practice.test.tsx` "the answer flows in one word at a time" | met | It compares exact looks at 6999, 7000, 7239, 7240, 7719, 7720, 7959 and 7960 ms. It checks that 「聞く」 and the marks are absent before 7960 ms and present at 7960 ms. The default delay comes from `DEFAULT_DELAY_MS` (7000). |
| AC-2 | Pattern practice: the pattern words flow in like the others | "the pattern words flow in like the others" | met | At delay + 0, `I'm` alone is fresh. At delay + 240, `I'm` is shown in `palette.pattern` and `about` is fresh. The marks are off at delay + 1439 and the answer is whole at delay + 1440 (240 × 6). |
| AC-3 | With a delay of 3000 ms, the first word is fresh at 3000 ms and the second at 3240 ms | "the answer waits for the delay given" (3000) | met | At 2999 ms all words are hidden. At 3000 ms it is `fresh, hidden`, still the same at 3239 ms, and `shown, fresh` at 3240 ms. The test also checks that the bar runs for 3000 ms and never for 7000 ms. |
| AC-4 | A phrase that comes back, the next phrase, and 「もう一度流す」 start all hidden, and only the first word is fresh at the delay | "every showing starts on the card with nothing shown", plus "もう一度 starts the showing again" | met | The named test covers a phrase coming back after 言えなかった, the next phrase after a mark, and 次へ after a failed save. Each starts all hidden and shows only the first word fresh at 7000 ms. Replay (もう一度流す) is not in the named test. The other test covers it: hidden at 6999 ms after replay, only the first word fresh at 7000 ms. |
| AC-5 | No timer is left when the view is closed while waiting, flowing in, or answered | "the timers are cleared when the view is closed" | met | It closes the view at 1000 ms (waiting), 7100 ms (first word fresh), 7500 ms (flowing), 7960 ms (answered) and after a replay. Each time it checks `jest.getTimerCount() === 0`. |
| AC-6 | `settingsRepository`: default 7000; 1000, 2000, `abc` read as 7000 without touching the row; 3000/5000/7000/9000 kept; setting 1000 or 2000 throws | `src/storage/settingsRepository.test.ts` | met | With no row the delay is 7000. Stored `1000`, `2000` and `abc` (and others) read as 7000, and the row is unchanged after each read. 3000, 5000, 7000 and 9000 are read back. `setAnswerDelayMs(1000)` and `setAnswerDelayMs(2000)` reject and nothing is written. |
| AC-7 | Settings shows 3秒, 5秒, 7秒, 9秒 in order, 7000 checked; choosing 9秒 stores 9000 and the next practice waits 9000 ms | `src/App.test.tsx` "the settings screen", "the look of the choices", "the chosen delay is used and kept" | met | The radio order is exactly `delay-3000, -5000, -7000, -9000` with labels 3秒, 5秒, 7秒 and 9秒, and 7000 is checked by default. Pressing 9秒 checks it and stores `'9000'`. In the next practice there is no fresh word at 8999 ms and exactly one (`toHaveLength(1)`) at 9000 ms. |
| AC-8 | A practice started before the stored delay is read uses 7000 | "a practice started before the stored delay is read uses 7000" | met | The stored value is 3000 and reading it is held back. No fresh word at 6999 ms, and a fresh word at 7000 ms. The check is `> 0` (see Weak tests). |
| AC-9 | `src/firstWords.ts` and its test are gone; the removed names appear nowhere in `src` | `git diff --name-status origin/main...HEAD` and the grep | met | Both `src/firstWords.ts` and `src/firstWords.test.ts` are `D`. The grep over `src` printed nothing (exit 1). |
| AC-10 | The requirements give the new delay | The two greps and numstat | met | Each grep prints one line (line 140). Numstat is `1 1` for both files. |
| AC-11 | Nothing else changes | `git diff --name-only origin/main...HEAD` | met | 10 files, all in scope. No `app.json`, no schema, no `src/Settings.tsx`. The spec and work item were already on `origin/main` (merged in #254), so they do not show in the diff. |
| AC-12 | The checks pass | `.koba/evidence/058/verify.log`, `result.json`, re-run | met | The log shows lint, type check and 28 suites / 419 tests passing. `result.json` says ok, exit 0, head `ad1d90b`, nothing uncommitted. The verifier re-ran lint, typecheck and the affected suites (10 suites, 290 tests): all pass. |

## Files touched

- Changed: `docs/requirements.md`, `docs/requirements.ja.md`, `src/App.tsx`, `src/App.test.tsx`, `src/Practice.tsx`, `src/Practice.test.tsx`, `src/storage/settingsRepository.ts`, `src/storage/settingsRepository.test.ts`
- Deleted: `src/firstWords.ts`, `src/firstWords.test.ts`
- Changes not in the spec: no. Removing the `CHUNK_SET` import from `App.tsx` follows from removing `firstPatterns`.
- Changes to tests or verification settings: tests changed as the spec lists; no change weakens verification. `.koba/verify.sh`, `.koba/config.json`, `package.json`, the lint settings and `tsconfig.json` are unchanged. The tests removed are the ones the spec lists. The helper waits (`reveal()` in both test files) grew from 7000 to 11000 ms, which covers 7000 + 240 × 16. The settings-repository test now also checks that reading writes nothing. No `.skip` or `.only` was added.

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests
  - AC-8: `src/App.test.tsx` "… uses 7000" checks `getAllByTestId('answer-word-fresh').length > 0` instead of exactly one fresh word. The check at 6999 ms still rules out the stored 3000, so the criterion is covered.
  - AC-4: the named test "every showing starts on the card with nothing shown" does not cover もう一度流す. Replay is only covered by "もう一度 starts the showing again".
- Conditional instructions in the spec
  - "`src/Settings.tsx` only if needed": it was not changed. The labels come from `DELAY_CHOICES` (`${ms / 1000}秒`), and the four labels are asserted in App tests. Correct branch.
  - "`src/storage/database.test.ts` only if it names a delay value": it names `'3000'`, which is still a valid choice, so no change was needed. Correct branch.
  - No record was required.
- Conflicts with the project's testing rules: none. Timing is checked in unit tests with Jest fake timers. No E2E flow or screenshot is asked for. No test presses a button twice where the first press removes it.

## Things for a human to check

- The spec's `human_check`: practise on a build after the merge. The answer should appear one word at a time after about 7 seconds, and settings should show 3秒, 5秒, 7秒 and 9秒.
- `result.json` asks for a human review because `src/storage/**` changed. The change only sets `DELAY_CHOICES` to `[3000, 5000, 7000, 9000]` and `DEFAULT_DELAY_MS` to 7000.

## Follow-ups

- AC-8: in `src/App.test.tsx` "a practice started before the stored delay is read uses 7000", assert `toHaveLength(1)` on `answer-word-fresh` at 7000 ms instead of `length > 0`, the same way AC-7's test does.
- AC-4: add the もう一度流す (replay) case to `src/Practice.test.tsx` "every showing starts on the card with nothing shown", so that the test the spec names covers everything the criterion lists.
