# Evidence: spec 081 the set sheet rises above the keyboard on Android

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: not required (risk.human_review is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-20T08:15:50Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | With Android set, after 「フレーズ集をつくる」, `set-avoid` holds the sheet and the name input. Padding is 0 at first and 300 after `keyboardDidShow` (screenY 500, layout height 800) | `src/App.test.tsx`, describe "the keyboard and the set sheet", test "on Android the sheet is lifted above the keyboard" | met | The test sets Android with `jest.replaceProperty(Platform, 'OS', 'android')`. It checks with `within(avoid).getByTestId` that `set-sheet` and `set-name-input` are inside `set-avoid`. It asserts `paddingOf()` is `0`, then sends the layout (height 800) and a `keyboardDidShow` with screenY 500, then asserts `toBe(300)`. 300 is 800 − 500 from the spec's own figures, not copied from the code. React Native's `KeyboardAvoidingView.js` (lines 220–221) listens for `keyboardDidShow` on Android. Re-run now: 2 passed. Without the change, Android's `behavior` would be `undefined` and the padding would stay 0, so the test would fail. |
| AC-2 | The same on iOS with `keyboardWillShow`: padding 300 | Same describe, test "on iOS the sheet is lifted as before" | met | The test sets iOS, asserts 0, then 300 after `keyboardWillShow`. React Native's KAV (lines 215–216) listens for `keyboardWillShow` on iOS. The test does not check again that the sheet is inside `set-avoid` (see Follow-ups). |
| AC-3 | Existing tests do not change | `git diff -U0 origin/main...HEAD -- src/App.test.tsx` (origin/main = 0de64fd, the merge base) | met | The diff has two parts. One changes only the import line (adds `Keyboard`). The other adds lines at `@@ -5113,0 +5114,63 @@`, after the last line of the file on origin/main. |
| AC-4 | Nothing else changes | `git diff --name-only origin/main...HEAD` | met | It prints only `src/App.test.tsx`, `src/PhraseSets.tsx` and files under `.koba/evidence/081/`. The spec and the work item are already on main, so they do not show; the list is still within what AC-4 allows. In `PhraseSets.tsx` the KAV gets `behavior="padding"` and `testID="set-avoid"`, and the `Platform` import is removed. |
| AC-5 | The checks pass | `.koba/evidence/081/verify.log`, `.koba/evidence/081/result.json` | met | `result.json`: `ok: true`, `exit_code: 0`, `head: bf14375` (the current HEAD), `uncommitted: []`. The log shows lint, type check and unit tests ran, with 497 of 497 passing. E2E was skipped, which follows the project's rule that E2E is off the gate. |

## Files touched

- Changed: `src/App.test.tsx`, `src/PhraseSets.tsx` (changed_files in result.json)
- Changes not in the spec: no
- Changes to tests or verification settings: no. Compared with origin/main, nothing changed in `.koba/verify.sh`, `.koba/config.json`, `package.json`, `tsconfig.json` or the lint and jest configs. No existing test was changed.

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests: "on iOS the sheet is lifted as before" does not check that `set-sheet` and `set-name-input` are inside `set-avoid`. AC-2 says "the same", but only the Android test checks this. Because the component is the same on both platforms, the risk is low.
- Weak tests: the tests call the captured listener callbacks directly instead of emitting through `Keyboard`. The spec describes this approach in its prototype note, so it is acceptable.
- Conditional instructions in the spec: none. Change 1 says to remove `Platform` "if nothing else uses it". It was removed, and nothing else in `PhraseSets.tsx` uses `Platform`.
- Conflicts with the project's testing rules: none. `render` is awaited, the tests use no E2E or screenshots, no test presses a button twice, and mocks are restored in `afterEach`.

## Things for a human to check

- The spec's `human_check`: on an Android phone, with a build made after the merge, open フレーズ集をつくる and the pencil of a set of your own. Check that the name field and the tag field stay above the keyboard and can be typed in. Unit tests cannot show how this behaves on a real device with the edge-to-edge window.

## Follow-ups

- AC-2 / `src/App.test.tsx` "on iOS the sheet is lifted as before": the test does not assert that `set-sheet` and `set-name-input` are inside `set-avoid`, as the Android test does.
