# Evidence: spec 121 no 閉じる at the bottom; the back arrow closes

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-22T13:23:59.598Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Whether the change is exactly the patch | met | Re-ran both checks. `git apply --check -R work-items/121-no-close-button.patch` succeeds. `git diff origin/main...HEAD -- src e2e \| git patch-id --stable` and `git patch-id --stable < work-items/121-no-close-button.patch` print the same id, `6e12a3ac…`. `origin/main` is at the merge base `894de4c`. |
| AC-2 | No 閉じる is left on these screens | No 閉じる and no `closeApart` are left | met | Re-ran both `git grep` commands and both print nothing. `ac2.txt` is empty (0 bytes), which matches. |
| AC-3 | The tests that open and close these screens pass with the arrow | The tests that open and close these screens pass with the arrow | met | `ac3.txt` shows `Tests: 256 skipped, 26 passed, 282 total`. A re-run of the same command gave the same line. 26 passed, which meets "at least 20", and none failed. |
| AC-4 | A test fails if 閉じる comes back | A test fails if 閉じる comes back | met | `ac4.txt` lists "the registration screen" as failing (3 failed, 2 passed). The test now contains `expect(screen.queryByText('閉じる')).toBeNull()`, so putting the button back fails it. The working tree is clean, apart from the untracked evidence folder. |
| AC-5 | Only the files in Scope change | Only files in Scope change | met | `git diff --name-only origin/main...HEAD` lists the 6 E2E flows, `src/App.tsx` and `src/App.test.tsx`, all in Scope. |
| AC-6 | The checks pass, with the same number of tests | The checks pass, with the same number of tests | met | `verify.log` shows the lint, type check and unit-test stages, ending `Tests: 758 passed, 758 total`. `result.json` shows ok/exit 0, and a re-run of `npx jest` also gave 758 passed. The evidence does not record the total on the merge base; it was inferred: the diff adds or removes no `test(`/`it(` line, so the total is unchanged, and it agrees with the spec's figure of 758 on main. |

## Files touched

- Changed: `e2e/attempts.yaml`, `e2e/edit.yaml`, `e2e/hint.yaml`, `e2e/listen.yaml`, `e2e/practice.yaml`, `e2e/register.yaml`, `src/App.test.tsx`, `src/App.tsx`
- Changes not in the spec: no (the diff matches the patch's patch-id; the source change only removes the four 閉じる buttons and `closeApart`, and updates two comments)
- Changes to tests or verification settings: tests yes, as the spec lists; verification settings no (`.koba/`, `package.json` and the lint/Jest settings are untouched). Swapped assertions:
  - `expectButton('閉じる', …)` became `queryByText('閉じる')).toBeNull()`, and ordering checks against 閉じる became `indexOf('閉じる')).toBe(-1)`. Both match the spec.
  - The removed `marginTop: 40` check is replaced by `marginTop: 60` checks on まとめて足す ("the registration screen has the new look") and on このフレーズを消す ("直す opens the phrase"), as the spec decided.

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests:
  - AC-3 only asks for "at least 20 passed", which is looser than the 26 that actually run. The spec chose this, so it does not block.
  - `ac4.txt` is a trimmed excerpt (failure headers and the `Tests:` line), not the full output. It is still enough to show the required failure.
- Points that could not be checked from the evidence: the test total on the merge base (AC-6) is not recorded; it was inferred from the diff and the spec's figure of 758.
- Conditional instructions in the spec: "If the patch does not apply, stop and write a record". The patch applied, which AC-1 confirms, so the "stop" branch was not taken and no record is needed. `.koba/log/` does not exist, which is consistent with that.
- Conflicts with the project's testing rules: none. No criterion asks for an E2E flow or a screenshot; the E2E flows were edited but are off the gate, as `CLAUDE.md` says. Consecutive `back-button` presses (for example in "the fields" and "back to the text, and closing") look up the button again with `getByTestId` after each awaited press, so the second press hits the newly mounted screen's arrow, not an unmounted element (record 2026-12-11-01).

## Things for a human to check

- The spec's `human_check`: on the simulator, フレーズを足す and フレーズを直す should show no 閉じる at the bottom. The operator attaches screenshots to the pull request; none are in the evidence, as expected.
- The six changed Maestro flows (`e2e/{attempts,edit,hint,listen,practice,register}.yaml`, `tapOn: '閉じる'` changed to `tapOn: '戻る'`) have not been run. Two of the changed steps are now immediately followed by an unchanged `tapOn: '戻る'`. Someone running the flows by hand should confirm that each one presses the intended arrow.

## Follow-ups

- One spec decision has no unit test: pressing the back arrow on フレーズを直す while 「このフレーズを消しますか？」 is open should first cancel the question. "removing asks first" and "a failed removal" in `src/App.test.tsx` dismiss it with 消さない instead. Worth adding a test for this.
