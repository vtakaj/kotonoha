# Evidence: spec 090 the end of practice counts the phrases said aloud and lists every phrase practised

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-20T23:22:36.821Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | No leaf grown: 「2フレーズ、口に出した！」, `end-counts` 「言えた 1・言えなかった 1」, no `end-turned`, ordered texts of `end-practised`, leaves width 32, only button ホームに戻る closes | The test exists in `src/Practice.test.tsx` under the describe "the end screen lists what was practised". It checks the exact heading. It compares the `end-counts` text and the full ordered text list of `end-practised` with `toEqual`. It checks that `end-turned` is absent, that `leaf-turned` is in `practised-a` and `leaf-turning` in `practised-b`, both with width 32. It checks there is exactly one button, and that pressing ホームに戻る calls `onClose` once. | met | Passed when re-run. The full suite shows 572 passed in `verify.log` and in the verifier's own run. |
| AC-2 | Count by the last mark: 「2フレーズ、口に出した！」 and 「言えた 1・言えなかった 1」 | The test makes 5 marks (NG, NG, OK, NG, NG), checks that `onMark` was called 5 times, and checks the heading and 「言えた 1・言えなかった 1」. A first-mark count would give 0/2, so the test tells the two rules apart. | met | Re-run: passed |
| AC-3 | Grown leaf under 今日、言えた, the others under 練習したフレーズ, no phrase twice | The test checks that the first two texts are the heading and the count line, and that 今日、言えた comes before 練習したフレーズ. It compares the exact text lists of `end-turned` and `end-practised`, checks the width-80 leaf in `end-turned`, and checks that Good morning appears exactly once. | met | Re-run: passed |
| AC-4 | Every leaf grew: 「言えた 2・言えなかった 0」, `end-turned` shown, no `end-practised` | The test checks 「言えた 2・言えなかった 0」, that `end-turned` is shown and that `end-practised` is absent. | met | Re-run: passed |
| AC-5 | Every save failed: 「口に出した！」, 「記録できませんでした」, no sections, ホームに戻る shown | Two saves are rejected and passed with 次へ. The test checks 「口に出した！」, the `end-counts` text 「記録できませんでした」, that neither section is shown, that Good morning is absent, and that the ホームに戻る button is there. | met | Re-run: passed |
| AC-6 | Pattern practice: 「4フレーズ、口に出した！」, 「言えた 3・言えなかった 1」, targets in pattern order | The test uses `twoPatterns`, with all four phrases turned on 1 and 2 June and the practice on 3 June. It checks 「4フレーズ、口に出した！」 and 「言えた 3・言えなかった 1」, and that the targets in `end-practised` are exactly know1, know2, out1, out2. | met | Re-run: passed |
| AC-7 | The look of the end screen with the list | The test checks every size, weight and colour role in the criterion. It checks the labels' radius 12, padding 2 and 10, the `sticker2` and `flat` backgrounds, and that `borderWidth` is undefined. `expectEveryTextThemed` is called. `end-counts`, both sections and both rows are inside the `ScrollView`; ホームに戻る is outside it. | met | Re-run: passed |
| AC-8 | Existing tests change only as listed | The verifier read `git diff -U0 origin/main...HEAD` (origin/main is the merge base, `e2f5259`). Every changed hunk is inside one of the 9 listed tests or in the new describe, which runs from line 1873 to the end of the 2026-line file. The import lines did not change. Each changed test changes only as the spec's list describes. | met | `git diff -U0` |
| AC-9 | 「今日も口に出した。」 is gone from the app | `git grep -n "今日も口に出した" -- src/Practice.tsx` prints nothing (exit code 1). | met | Command output |
| AC-10 | Nothing else changes | `git diff --name-only origin/main...HEAD` lists only `src/App.test.tsx`, `src/Practice.test.tsx` and `src/Practice.tsx`. All three are in Scope. | met | Command output |
| AC-11 | The checks pass | `verify.log` shows lint, type check and unit tests passing (35 suites, 572 tests), with E2E skipped as the project intends. `result.json` has `ok: true` and `exit_code: 0`, at head `f1753d0`. The verifier re-ran lint, typecheck and jest: all pass, 572 of 572. | met | `.koba/evidence/090/verify.log`, `.koba/evidence/090/result.json`, the verifier's own run |
| AC-12 | The list follows the order first shown, not the order finished | The marks are NG on おはよう, OK on ありがとう, then OK on おはよう. The test compares the exact text list: Good morning before Thank you, both labelled 言えた. This fails if the list followed the order finished, or if the label used the first mark. | met | Re-run: passed |

## Files touched

- `src/App.test.tsx` (changed)
- `src/Practice.test.tsx` (changed)
- `src/Practice.tsx` (changed)
- Changes not in the spec: no. `src/Practice.tsx` changes only the `finished` branch and the end-screen styles. The new styles use existing palette roles and `type` presets.
- Changes to tests or verification settings: tests changed only as the spec lists (AC-8). `.koba/verify.sh`, `.koba/config.json` and the lint settings are not in the diff. The changed existing tests now look inside narrower sections and add checks; none of them drops an assertion without putting a stricter one in its place.

## Screenshots

None. E2E is off the gate and the spec asks for no screenshot.

## Verifier's findings

- Weak tests: none that block. One minor point: AC-2 ("the count is by the last mark of each phrase in this practice") depends on the queue order to send each mark to the intended phrase, and only checks the totals. Its expected value still separates "last mark" from "first mark".
- Points that could not be checked from the evidence: none.
- Conditional instructions in the spec: none. The spec has no "if X cannot be done, do Y" instructions, and there is no `.koba/log/` folder.
- Conflicts with the project's testing rules: none. Every criterion is checked in unit tests; no E2E flow or screenshot is asked for; time is moved with fake timers; no test presses a button again after the first press removed it; the spec names every existing test it changes (issue #174 rule).

## Things for a human to check

- The spec's `human_check`, on a 375 x 812 iPhone, after a practice where no leaf grows and after one where some do:
  - the heading 「Nフレーズ、口に出した！」 fits on one line with a two-digit N
  - the count line, the 練習したフレーズ section and its rows (small leaf, English over Japanese, the label on the right) read well
  - the 言えた / 言えなかった labels do not look pressable
  - the wording feels cheering
- The Maestro flows `e2e/attempts.yaml:34` and `e2e/look.yaml:52` still wait for 「今日、言えた」. This only holds if a leaf grows in those flows. E2E is off the gate, so nobody has run them against this change.

## Follow-ups

- None
