# Evidence: spec 077 the time before the answer gets shorter as the phrase is said

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-20T07:36:39Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | `answerDelayFor` gives the 13 listed values | `src/answerDelay.test.ts` has a `test.each` with exactly the 13 cases in the criterion, each checked with `toBe(expected)`. The expected values come from the spec's table, not from the code. | met | The verifier re-ran it and all 13 passed. `verify.log` shows 492 of 492 tests passing. |
| AC-2 | A phrase said 4 times: bar 3000 ms, note 「3秒に短縮」, first word at 3000 ms, again after 「もう一度」 | The test "a phrase said four times waits three seconds, and says so while waiting" checks every point in the criterion: `Animated.timing` called with `duration: 3000`, no 7000 call, the text 「3秒に短縮」, the style `{fontFamily: fonts.body, color: palette.textSoft, fontSize: 14, opacity: 1}`, no word at 2999 ms, the first word fresh at 3000 ms, then opacity 0. After 「もう一度」 it checks two 3000 ms calls, opacity 1, and the same 2999/3000 ms timing again. | met | It passed when the verifier re-ran it. |
| AC-2b | `delay-note` right after the bar, centred | "the note sits right under the bar, centred" checks that the testIDs in tree order are exactly `['time-left','time-left-fill','delay-note']` and that `textAlign` is `'center'`. | met | It passed when the verifier re-ran it. |
| AC-2c | Pattern practice shortens the time too | "pattern practice shortens the time too, after the pattern card" uses `k1`, which is the first phrase of the first pattern in `twoPatterns`, said 4 times. It checks the card at 0 ms, the phrase after 3000 ms, the note 「3秒に短縮」, all words hidden at 2999 ms and the first word fresh at 3000 ms. | met | It passed when the verifier re-ran it. |
| AC-3 | Said once: no note, 7000 ms | "a phrase said less than twice waits…" checks that `a` comes first (おはよう), has no `delay-note`, is still hidden at 6999 ms and fresh at 7000 ms. | met | It passed when the verifier re-ran it. |
| AC-4 | Setting 3000, said 4 times: no note, 3000 ms | "the settings stay the longest time" uses a setting of 3000 and `a` said 4 times. It checks there is no note and the first word comes at 3000 ms, not at 2999 ms. | met | It passed when the verifier re-ran it. |
| AC-5 | Setting 3000, said 6 times: 「2秒に短縮」, 2000 ms | "a phrase said six times waits two seconds, from three in the settings" checks the text 「2秒に短縮」, all words hidden at 1999 ms and the first word fresh at 2000 ms. | met | It passed when the verifier re-ran it. |
| AC-6 | Settings show `delay-auto` | `src/App.test.tsx` "the settings say the time gets shorter as a phrase is said" checks the exact text, the style `type.soft`, that the line comes after 「日本語が出てから…」 in tree order, and calls `expectEveryTextThemed()`. | met | It passed when the verifier re-ran it. |
| AC-7 | No existing test changes | `git diff -U0 origin/main...HEAD` on both test files has no `-` lines. The hunks start at 1648 (`origin/main` has 1647 lines) and 5022 (`origin/main` has 5021 lines), so lines are only added after the last line of each file. | met | The diff output |
| AC-8 | Nothing else changes | `git diff --name-only origin/main...HEAD` lists only the 6 files in scope. The spec and work item are already on main. `.koba/evidence/077/` is untracked. | met | The diff output |
| AC-9 | The checks pass | `verify.log` shows lint, type check and unit tests passing (33 suites, 492 tests). E2E was skipped, which is allowed because E2E is off the gate. `result.json` has `ok: true`, `exit_code: 0` and a head that matches HEAD `6b55d18`. | met | `.koba/evidence/077/verify.log`, `result.json` |

## Files touched

- Added: `src/answerDelay.ts`, `src/answerDelay.test.ts`
- Changed: `src/Practice.tsx`, `src/Settings.tsx`, `src/Practice.test.tsx`, `src/App.test.tsx`
- Changes not in the spec: no. The `delayMs` state in `src/Practice.tsx` was renamed to `settingMs`, and `delayMs` is now worked out on every render; the verifier judged this to be the way change 2 is meant to be done. `Practice` is used only by `App.tsx`, so the 3-second challenge (out of scope) is not affected.
- Changes to tests or verification settings: no. `.koba/verify.sh`, `.koba/config.json`, `package.json` and the lint and tsconfig files are unchanged, and no existing test was changed.

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests: none that matter. The expected values come from the spec and are not copied from the implementation, and no test is skipped or runs only under a condition. (The `Animated.timing` spy is restored by the existing `afterEach(jest.restoreAllMocks)`.)
- Points that could not be checked from the evidence: none.
- Conditional instructions in the spec: none.
- Conflicts with the project's testing rules: none. All the timing checks are unit tests with Jest fake timers, `render` is awaited, and no button is pressed twice after it has been removed.

## Things for a human to check

- The spec's `human_check`: on a build after the merge, practise with a phrase said four times or more. Check that 「3秒に短縮」 (or 2秒) under the bar is easy to read and that the shorter wait feels right.
- The spec leaves the 「既定で7秒」 wording in `docs/requirements.ja.md` to the owner.

## Follow-ups

- None
