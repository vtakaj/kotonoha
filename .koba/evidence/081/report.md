# Evidence: spec 081 the set sheet rises above the keyboard on Android

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: not required (risk.human_review is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-20T07:49:05Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | On Android, `set-avoid` holds `set-sheet` and `set-name-input`, padding 0, then 300 after layout 800 and `keyboardDidShow` at `screenY` 500 | `src/App.test.tsx`, describe "the keyboard and the set sheet": "on Android the sheet is lifted above the keyboard" | met | It sets `Platform.OS` to `android` with `jest.replaceProperty` and opens the sheet with `set-create`. It checks that `set-sheet` and `set-name-input` sit inside `set-avoid` (`within(...).getByTestId`, which throws if they are missing) and that the padding is 0. It then sends a layout of height 800 at y 0 and a `keyboardDidShow` with `screenY` 500, and expects padding 300. Re-run of the describe: 2 passed. In `src/PhraseSets.tsx:177`, `behavior="padding"` is set with no platform check and `testID="set-avoid"` is there. |
| AC-2 | The same on iOS with `keyboardWillShow`: padding 300 | "on iOS the sheet is lifted as before" | met | It sets `Platform.OS` to `ios`, sends `keyboardWillShow`, and expects 300 (and 0 before that). It passed when re-run. |
| AC-3 | Existing tests do not change | `git diff -U0 origin/main...HEAD -- src/App.test.tsx` | met | Only line 4 changes, and the only change there is adding `Keyboard`. The other hunk is `@@ -5099,0 +5100,63`, and `origin/main:src/App.test.tsx` is 5099 lines long, so every added line comes after its last line. |
| AC-4 | Nothing else changes | `git diff --name-only origin/main...HEAD` | met | It prints only `src/App.test.tsx` and `src/PhraseSets.tsx`, both in the allowed list. The spec and the work item were already on main (b533f4b), and `.koba/evidence/081/` is untracked. |
| AC-5 | The checks pass | `.koba/evidence/081/verify.log` and `result.json` | met | Lint, type check and unit tests ran: 32 suites, 477 tests passed. `ok: true`, `exit_code: 0`, head `cde6fc6` with no uncommitted changes. E2E was skipped, which follows the project rule. |

## Files touched

- Changed: `src/App.test.tsx`, `src/PhraseSets.tsx`
- Changes not in the spec: no. The change in `src/PhraseSets.tsx` is limited to the import (`Platform` removed; nothing else in the file uses it) and the `KeyboardAvoidingView` line.
- Changes to tests or verification settings: no. Nothing changed in `.koba/`, `package.json` or the lint and Jest settings. No existing test was changed.

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests: none that matter. Both tests compare exact values (0 and 300). They catch the keyboard listeners with a spy that still calls the real `Keyboard.addListener`, and they restore the mocks in `afterEach`.
- Could not be checked from the evidence: the spec's claim that both tests fail without the change, because that means changing the working tree. On reading the code it holds: with `behavior` undefined on Android, `KeyboardAvoidingView` does not apply `paddingBottom`, and without the `testID` the iOS test cannot find `set-avoid`.
- Conditional instructions in the spec: none.
- Conflicts with the project's testing rules: none. The criteria are checked in unit tests, with no E2E, no screenshot, and no timing dependence (the keyboard events have `duration: 0` and are sent inside `act`).

## Things for a human to check

- From the spec's `human_check`: with a build made after the merge, on an Android phone, open フレーズ集をつくる and the pencil of one of your own sets. Check that the name field and the tag field stay above the keyboard and can be typed in. The unit tests only simulate the keyboard event, so how this looks on a real edge-to-edge Android window has not been checked.

## Follow-ups

- None
