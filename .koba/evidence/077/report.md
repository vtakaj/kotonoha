# Evidence: spec 077 the time before the answer gets shorter as the phrase is said

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-20T07:53:41Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | `answerDelayFor` gives the times of the spec's table for each setting and count | `src/answerDelay.test.ts`: 13 hand-written `test.each` cases, "a setting of %i ms, said %i times: %i ms" | met | The expected values match the spec's table and were not copied from the code. They pass when re-run. |
| AC-2 | With the default setting and `a` said 4 times, the bar runs 3000 ms, 「3秒に短縮」 shows while waiting, and the first word comes at 3000 ms, also after 「もう一度」 | `src/Practice.test.tsx`: "a phrase said four times waits three seconds, and says so while waiting" | met | The bar timing is called with `duration: 3000` and never 7000. The note reads 「3秒に短縮」 in `fonts.body`, `palette.textSoft`, size 14, opacity 1. No word shows at 2999 ms; the first word is fresh at 3000 ms and the note is then at opacity 0. After 「もう一度」 there is a second 3000 ms timing, the note is back to opacity 1, and the word again comes at 3000 ms. The test data is 4 `ok` and 3 `ng`, so a misses-counted bug would fail it. It passes. |
| AC-2b | `delay-note` comes right after the bar in tree order and is centred | `src/Practice.test.tsx`: "the note sits right under the bar, centred" | met | `slice(at, at+3)` equals `['time-left','time-left-fill','delay-note']`, and `textAlign` is `'center'`. It passes. |
| AC-2c | In pattern practice, after the 3000 ms pattern card, the phrase shows 「3秒に短縮」 and its first word turns fresh at 3000 ms | `src/Practice.test.tsx`: "pattern practice shortens the time too, after the pattern card" | met | `k1` is the first phrase of the first pattern in `twoPatterns`. The card leaves at 3000 ms, then 「3秒に短縮」, no word at 2999 ms and a fresh first word at 3000 ms. It passes. |
| AC-3 | With `a` said once, `a` has no `delay-note` and its first word comes at 7000 ms | `src/Practice.test.tsx`: "a phrase said less than twice waits the time of the settings, with no note" | met | With `a` said once and `b` said 6 times, `a` is shown first and has no note. No word at 6999 ms, a word at 7000 ms. It passes. |
| AC-4 | With a setting of 3000 and `a` said 4 times: no note, the first word at 3000 ms | `src/Practice.test.tsx`: "the settings stay the longest time" | met | No note, and the first word comes at 3000 ms. It passes. |
| AC-5 | With a setting of 3000 and `a` said 6 times: 「2秒に短縮」, the first word at 2000 ms | `src/Practice.test.tsx`: "a phrase said six times waits two seconds, from three in the settings" | met | The note reads 「2秒に短縮」, no word at 1999 ms, a word at 2000 ms. It passes. |
| AC-6 | The settings show `delay-auto` after the existing line, themed | `src/App.test.tsx`: "the settings say the time gets shorter as a phrase is said" | met | It checks the exact text, the `type.soft` style, that the note comes after the existing line in tree order, and `expectEveryTextThemed()`. It passes. |
| AC-7 | No existing test changes | `git diff -U0 origin/main...HEAD` on the two test files | met | It deletes nothing and has one added block per file. In `App.test.tsx` the block is after line 5099; in `Practice.test.tsx` it is after line 1647. Both are the last lines on `origin/main`. |
| AC-8 | Nothing else changes | `git diff --name-only origin/main...HEAD` | met | It lists the 6 files in scope and the files under `.koba/evidence/077/`, and nothing else. The spec and work item are already on main. The one uncommitted change is `.koba/evidence/077/result.json`, which is evidence. |
| AC-9 | The checks pass | `verify.log`, `result.json`, and the verifier's own re-run | met | lint, the type check and the unit tests ran, with 33 of 33 suites and 495 of 495 tests passing, and E2E skipped as the gate allows. `result.json` has `ok: true` and `exit_code: 0` at head `ee85e0d`. The verifier re-ran lint, the type check and the 20 spec tests; all passed. |

## Files touched

- Added: `src/answerDelay.ts`, `src/answerDelay.test.ts`
- Changed: `src/Practice.tsx`, `src/Settings.tsx`, `src/Practice.test.tsx`, `src/App.test.tsx`
- Changes not in the spec: no
- Changes to tests or verification settings: no (nothing changed in `.koba/verify.sh`, `.koba/config.json`, the lint or tsc settings, or `package.json`; no existing test was changed or skipped)

## Screenshots

None. E2E is off the gate, and no criterion asks for a screenshot.

## Verifier's findings

- Weak test: change 2 says counting only the results from `before` keeps a phrase's time the same through one practice. No test checks this: none feeds in new results during a practice and checks the wait stays the same. The 「もう一度」 part of AC-2 uses the same results as at the start, so it does not cover it. No acceptance criterion requires this.
- Weak test: the AC-2c test does not check the bar's duration (3000) in pattern practice, only when the word appears. The criterion does not ask for it.
- Conditional instructions in the spec: none.
- Conflicts with the project's testing rules: none. Timing is checked in unit tests with fake timers, as the project's rules say.

## Things for a human to check

- The spec's `human_check`: after the merge, practise a phrase said four times or more. Check that 「3秒に短縮」 (or 「2秒に短縮」) under the bar is easy to read and that the shorter wait feels right.
- `git fetch` failed in the verifier's environment because access to origin was denied. It compared against the local `origin/main` (b533f4b, which is also the merge base). Before merging, check that main on the server has not moved, which would affect AC-7 and AC-8.

## Follow-ups

- Spec 077, `src/Practice.test.tsx`: add a test that re-renders `Practice` with more `ok` results in the middle of a practice and checks the shown phrase's wait and its `delay-note` stay the same. This checks that only results from `before` are counted.
