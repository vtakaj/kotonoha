# Evidence: spec 052 the answer shows the first words first

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-18T19:13:31Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | Rule A gives 3 for the four pattern phrases | `src/firstWords.test.ts` "the first words of a pattern" | met | The test has all four cases from the criterion, each with `toBe(3)`. It passed when re-run (jest JSON: passed). |
| AC-2 | Rule B gives 3/1/1/2/3/3 | `src/firstWords.test.ts` "the first words without a pattern" | met | The test has all six cases with the expected values 3/1/1/2/3/3, including the `~`-leading pattern and the case where the phrase does not follow its pattern. Re-run: passed. |
| AC-3 | Phrase practice, `"Nice to meet you"`, the steps from 1999 ms to 3240 ms | `src/Practice.test.tsx` "the first words come first" | met | The loop checks the look before and at each boundary: hidden at 1999, `fff h` at 2000, the same at 2999, `sss f` at 3000, the same at 3239, all shown at 3240. 「聞く」 is absent before 3240 and present at 3240. Re-run: passed. |
| AC-4 | Pattern practice, `"I'm about to leave the office."`, after its pattern card | `src/Practice.test.tsx` "the pattern opens the answer" | met | After the 3000 ms pattern card the test checks `fff hhh` at +2000 and again at +2999, then `sss f hh` at +3000 with the first three in `palette.pattern` and `leave` in `textSoft`. The marks are hidden at 240×3−1 ms and the answer is whole at 240×3. Re-run: passed. |
| AC-5 | Phrase practice in the app with the chunk set: rule A for a set phrase, rule B for an own phrase, no pattern chip or look | `src/App.test.tsx` "phrase practice shows the first words of a pattern" | met | The test uses the real chunk set (`chunkSet.ts:23-26` has the phrase and the pattern) plus an own phrase. It checks `fresh×4, hidden×2` and `fresh×3, hidden×4` at 2000 ms and no `pattern-chip`. Once whole, every word is `palette.text`; the pattern look is `palette.pattern` (`Practice.tsx:359`), so the colour check can tell the two apart. Both phrases are confirmed seen. Re-run: passed. |
| AC-6 | `"Thanks."`: fresh at the delay, whole at D + 1000 ms | `src/Practice.test.tsx` "a phrase that is all first words" | met | `Thanks.` is hidden at 1999, fresh at 2000, still fresh with no marks at 2999, and shown with marks at 3000. Re-run: passed. |
| AC-7 | With a 1000 ms delay, first words at 1000 ms, next word at 2000 ms | `src/Practice.test.tsx` "the first words wait for the delay given" | met | With `answerDelayMs={1000}`: hidden at 999, `fff h` at 1000, the same at 1999, `sss f` at 2000. Re-run: passed. |
| AC-8 | Returning phrase, next phrase and 「もう一度流す」 start hidden and follow the flow | `src/Practice.test.tsx` "every showing starts on the card with nothing shown" (updated), plus "もう一度 starts the showing again" | met | The returning phrase, the next phrase and 次へ all start hidden and show `fff h` (Nice) or `ff` (Thank you) at 2000 ms. The 「もう一度流す」 case is not in the named test; "もう一度 starts the showing again" covers it (`hidden(4)` after replay, then `fff h` at 2000). Re-run: both passed. |
| AC-9 | No timer left when the view is closed at each stage | `src/Practice.test.tsx` "the timers are cleared when the view is closed" | met | The test closes the view at 1000 (waiting), 2500 (D+500, first words fresh), 3100 (the rest flowing in), 3240 (answered) and after a replay. Each time it checks `jest.getTimerCount()` is 0. Re-run: passed. |
| AC-10 | `src/storage/**` and `app.json` not changed | `git diff --stat origin/main...HEAD` | met | Only the 6 files under `src/` named in the Scope changed. There is no `src/storage/**` and no `app.json`. |
| AC-11 | Tests, type check and lint pass | `.koba/evidence/052/verify.log`, `result.json` | met | Lint, type check and unit tests passed: 27 suites, 412 tests, `ok: true`, exit 0, head `40b3062`, nothing uncommitted. Re-run of the three affected files: 224 passed, 0 failed, 0 pending. |

## Files touched

- Added: `src/firstWords.ts`, `src/firstWords.test.ts`
- Changed: `src/App.tsx`, `src/App.test.tsx`, `src/Practice.tsx`, `src/Practice.test.tsx`
- Changes not in the spec: yes
  - `src/Practice.test.tsx` has an extra test, "phrase practice with first patterns gives the first words of the pattern". It adds coverage and does no harm.
  - The test "the first word appears as a hint" was renamed to "the first words appear as a hint". The spec lists the old name.
  - Nothing outside the spec's Scope changed.
- Changes to tests or verification settings: yes
  - `src/App.test.tsx`: in "the chosen delay is used and kept" and "a practice started before the stored delay is read uses 2000", `getByTestId('answer-word-fresh')` became `getAllByTestId(...).length > 0`. The spec allows this explicitly.
  - Other existing tests had only their times and expected looks moved to the new flow. Each still checks the same thing as before.
  - `.koba/verify.sh`, `.koba/config.json`, `package.json` and the lint settings are not changed. Nothing is skipped or marked `.only`.

## Screenshots

None (E2E is off the gate; no criterion asks for a screenshot).

## Verifier's findings

- Weak tests: AC-8: the named test "every showing starts on the card with nothing shown" does not cover the 「もう一度流す」 case the criterion lists. It is covered only by a different test, "もう一度 starts the showing again".
- Conflict with the project's testing rules (issue #174): the spec's list "Existing tests this spec changes" is incomplete. These tests in `src/Practice.test.tsx` were also changed: "mark buttons appear with the answer", "one press saves and shows the next phrase", "a phrase that could not be said comes back at the end", "the time-left bar is seen only while the answer is hidden", "the answer stays whole while saving and after a failed save", "the native sentence keeps its look", "the marks wait for the whole answer", "聞く keeps its place", "もう一度 starts the showing again", "the answer card is a sticker", "a phrase of a pattern shows its answer like any phrase". The changes are timing-only and do not weaken anything; this is a finding against the spec, not against the implementation.
- Points that could not be checked from the evidence: none beyond E2E, which is outside the gate.
- Conditional instructions in the spec: none. The only hedged line is the note "E2E … is not changed (not confirmed)", and E2E is outside the gate.

## Things for a human to check

- The three questions under the spec's "Decisions for a human": the 1000 ms pause, rule B (up to the first comma, at most three words), and whether the first words should start fresh (soft) or shown (dark).
- The owner should feel the 1000 ms pause on a build after the merge, as `human_check` says.
- Run the Maestro flows by hand once. The spec says they are unaffected, but that is not confirmed.
- Added by whoever ran the cycle, not by the verifier: AC-4 says `the` is fresh after the first three words, but the fourth word of `"I'm about to leave the office."` is `leave`. Change 3 (word k + 1 fresh) and the AC's own "240 × 3 ms" both fit `leave`, and the test expects `leave`. Confirm that `the` in AC-4 is a slip in the spec.

## Follow-ups

- AC-8, `src/Practice.test.tsx` "every showing starts on the card with nothing shown": add the 「もう一度流す」 case, so this test covers all three showings its criterion names.
- Spec 052, section "Existing tests this spec changes": it missed 11 changed tests in `src/Practice.test.tsx` (listed above), against the rule from issue #174. The spec skill's check should compare this list with the tests that actually assert on the affected timing.
