# Evidence: spec 078 a tap on the answer card shows the whole answer

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-20T07:16:34Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | At 500 ms, a press on `answer-card` shows every word, 「聞く」 is there, both marks are usable, `time-left` has opacity 0; after 10000 ms more nothing changes; 言えた then calls `onMark('a', 'ok')` | "while waiting, it shows the whole answer and the marks can be used" in describe "a tap on the card". At 500 ms it first checks the marks are not usable, then presses the card and checks both words `shown`, 「聞く」, marks usable, `time-left` opacity 0; the same again after 10000 ms more; then `onMark('a','ok')` | met | Each check compares an expected value. The verifier re-ran the describe: 5 passed. `verify.log`: 469/469 passed |
| AC-2 | For "Nice to meet you" at 7000 ms, a press shows all four words and the marks are usable | "while the answer flows in, it shows the rest": checks `fresh,hidden,hidden,hidden` at 7000 ms with marks not usable, then after a press all four `shown` and marks usable | met | Re-run passed |
| AC-3 | Pressing the card twice leaves the whole answer; 「もう一度」 brings back waiting, and the first word comes at 7000 ms, not before | "on the whole answer it changes nothing, and もう一度 still starts over": two presses, all shown and marks usable; 「もう一度」 gives all hidden and marks not usable; all hidden at 6999 ms; `fresh,hidden,hidden,hidden` at 7000 ms | met | Re-run passed. The second press only weakly shows "does nothing" (see Weak tests) |
| AC-3b | `answer-card` has `accessible` false, and 「もう一度」 is found by role within the card | Test checks `card.props.accessible === false` and `within(card).getByRole('button', { name: 'もう一度' })` | met | Re-run passed. The implementation sets `accessible={false}` on the `Pressable` |
| AC-4 | After a press and 言えた, the next phrase starts with every word hidden and marks not usable | "the next phrase starts waiting again": press, 言えた, then `nativeNow()` is ありがとう, both words hidden, marks not usable | met | Re-run passed |
| AC-5 | No existing test changes | `git diff -U0 origin/main...HEAD -- src/Practice.test.tsx` has a single hunk `@@ -1584,0 +1585,63 @@` and deletes no lines; the file on `origin/main` is 1584 lines | met | Command run by the verifier |
| AC-6 | Nothing else changes | `git diff --name-only origin/main...HEAD` lists only `src/Practice.tsx` and `src/Practice.test.tsx` (the spec and work item were already on main); `.koba/evidence/078/` untracked | met | Command run by the verifier; `git status` clean apart from the evidence folder |
| AC-7 | The checks pass | `verify.log`: lint, type check and unit tests, 32 suites and 469 tests passed; E2E skipped (off the gate by project rule). `result.json`: `ok: true`, `exit_code: 0`, head `c8da674` | met | `.koba/evidence/078/verify.log`, `.koba/evidence/078/result.json` |

## Files touched

- Changed: `src/Practice.tsx`, `src/Practice.test.tsx`
- Changes not in the spec: no. The `src/Practice.tsx` diff only makes the card a `Pressable` (same `testID` and style, `accessible={false}`, `onPress` with `if (!answered) setStep(answeredAt)`) and adds `Pressable` to the import. Timers are cleared by the existing effect, which stops when `answered` is true
- Changes to tests or verification settings: no. `.koba/`, `package.json`, tsconfig, jest and lint config unchanged; no existing test changed

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests:
  - AC-3, "on the whole answer it changes nothing": the second press would pass even without the `if (!answered)` guard, because `setStep(answeredAt)` gives the same state when the answer is already whole. The result the spec asks for is checked; the guard itself is not
  - `verify.log` records only totals (469 passed), not the names of the five new tests. The verifier's re-run of `-t "a tap on the card"` showed 5 passed
- Points that could not be checked from the evidence: none beyond the above
- Conditional instructions in the spec: none
- Conflicts with the project's testing rules: none (no E2E or screenshot asked for; time-dependent checks use fake timers; the card stays mounted between the two presses, so the `fireEvent` rule is not touched; the new describe is at the end of the file)

## Things for a human to check

- From the spec's `human_check`: on a build after the merge, practise ten phrases holding the phone in one hand, saying them in the head, and check that a tap on the card then 言えた or 言えなかった keeps a good tempo

## Follow-ups

- `src/Practice.test.tsx`, describe "a tap on the card", test "on the whole answer it changes nothing…": add a check that would fail without the `if (!answered)` guard. For example, check that a press on the whole answer does not restart the step timers, or spy on how many times the state changes.
