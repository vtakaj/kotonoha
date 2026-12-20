# Evidence: spec 074 closing まとめて足す goes back to フレーズを足す

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-20T06:41:39.594Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | 閉じる on まとめて足す shows フレーズを足す with what was typed kept; its 閉じる then shows `set-contents`; nothing saved | New test "closing まとめて足す shows フレーズを足す as it was left" in `src/App.test.tsx` | met | The test types 書きかけ and Half done, opens まとめて足す and presses 閉じる. It checks the header フレーズを足す, both field values with `toBe`, and that `paste-input` is gone. A second 閉じる must show `set-contents`. `mockAddManyCalls` is 0 and 書きかけ is not in the contents. The verifier re-ran it and it passed. |
| AC-2 | The Android back on both steps of まとめて足す shows フレーズを足す (`true`); a second back shows the list | The two renamed tests in "the system back on Android", and "the phrase sets screen › back to the contents" | met | Each checks that `pressBack()` returns `true`, then the header フレーズを足す, then a second `pressBack()` returning `true`, then the list or `set-contents`. Covers the text step and the preview step (`previewOf`). |
| AC-3 | The other existing tests that close まとめて足す now close フレーズを足す too, and keep their checks | "a failed save…", "back to the text, and closing", "the status bar is dark", "the fields", "the gear opens the settings", "no screen shows kotonoha", "back to the contents" | met | Each has one more 閉じる. The required check on フレーズを足す was added in each: the header check where named, `bar()` dark, no `settings-button`, and `noOldName()`. None of their earlier checks was removed. |
| AC-4 | A successful save still shows the contents with the new phrases | `savePairs` and the saving tests | met | `savePairs` calls `setRegistering(false)` after `setPasting(false)` on success. The diff touches no saving test, and `src/App.test.tsx` passes on a re-run (163/163). |
| AC-5 | No other existing test changes | `git diff origin/main...HEAD -- src/App.test.tsx` | met | Every block in the diff belongs to one of the 9 named tests or to the new test. |
| AC-6 | Nothing else changes | `git diff --name-only origin/main...HEAD` | met | Lists only `src/App.tsx` and `src/App.test.tsx`; the evidence is under `.koba/evidence/074/`. |
| AC-7 | The checks pass | `verify.log`, `result.json` | met | Lint, type check and unit tests pass: 32 suites, 463/463 tests. `ok: true`, `exit_code: 0`, recorded head `4a1b2e7` is the current HEAD. The verifier re-ran lint, the type check and the App tests, all passing. |

## Files touched

- Changed: `src/App.tsx`, `src/App.test.tsx`
- Changes not in the spec: no. `openPaste` loses `setRegistering(false)` (change 1), `savePairs` gains it after a successful save (change 3); the back handler's `pasting` case and both 閉じる handlers are unchanged (change 2)
- Changes to tests or verification settings: tests changed only as the spec names (9 existing tests and 1 new one); `.koba/verify.sh`, `.koba/config.json`, lint and Jest settings untouched, and no test lost a check

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak test: "the status bar is dark": after the first 閉じる it checks only that `bar()` is `dark`, not that the screen is フレーズを足す. The spec only asks for the bar check, and other tests check that header.
- Weak test: "the fields": the change only adds a second 閉じる. The spec does not ask for a check here.
- Could not be checked from the evidence: the claim that the new test fails without the change. Running the tests against the old `App.tsx` was denied by permissions. Reading the code, it would fail: the old `openPaste` cleared `registering`, so 閉じる would show the list.
- Conditional instructions in the spec: none.
- Conflicts with the project's testing rules: none. No test presses a button twice where the first press removed it; every second 閉じる is a different button on フレーズを足す.

## Things for a human to check

- `human_check` in the spec is empty.
- `origin/main` has moved on since this branch started (spec 073 changed `src/App.tsx` and `src/App.test.tsx`). `git merge-tree` reports a clean merge, but the tests were not run on the merged tree; CI on the pull request is the check that matters.
- The change alters what the user sees after 閉じる or the back button on まとめて足す. Trying it once on a device is optional.

## Follow-ups

- `src/App.test.tsx`, "the status bar is dark": after the first 閉じる from まとめて足す, also check the header フレーズを足す, so the `bar()` check is known to run on that screen.
