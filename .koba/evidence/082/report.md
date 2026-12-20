# Evidence: spec 082 the back-arrow tests check the arrow's icon, and that まとめて足す opens on the text step again

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json, with no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-20T08:02:54.006Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | `expectTop` checks that `icon-back` has width 24 and the colour `palette.text`, and the three tests that use it pass | `src/App.test.tsx` lines 5036–5037 sit inside `expectTop`, right after the 44x44 size check. One line checks `props.width` is 24, using `within(back)` and `includeHiddenElements: true`. The other checks that the strokes from `propsUnder('icon-back')` include `{type:0, payload: processColor(palette.text)}`, the same check the settings test makes at line 2047. `propsUnder` searches the whole screen. That could give a false pass if a second `icon-back` were on screen, but `App.tsx` returns each `BackTop` screen on its own (lines 568, 626, 663, 695), so only this arrow is there. All three tests in the describe call `expectTop`. | met | The verifier re-ran `npx jest src/App.test.tsx -t "the back arrow on the screens under another"` and got 3 passed. `verify.log` shows 475/475 passed and `result.json` has `ok: true`, `exit_code: 0`, head `070767a`. |
| AC-2 | The まとめて足す test checks that `paste-input` is there and no `pair-card` is, right before `readText(THREE)`, and passes | Lines 5074–5075 come right after the second press of まとめて足す and before `await readText(THREE)`. They are `getByTestId('paste-input')` and `queryByTestId('pair-card')).toBeNull()`. | met | Same re-run as AC-1: the test passes. |
| AC-3 | Only these lines are added; nothing is deleted | `git diff -U0 origin/main...HEAD -- src/App.test.tsx` shows two hunks of +2 each (4 added lines) and no `-` lines. Both hunks are inside the describe, which starts at line 5029. | met | diff output |
| AC-4 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only `src/App.test.tsx`. The spec and the work item were already on `origin/main` through PR #330, which is allowed. `.koba/evidence/082/` is untracked. | met | diff output, `git status` |
| AC-5 | The checks pass | `verify.log` lists lint, type check and unit tests: 32 suites and 475 tests passed. E2E was skipped, which is expected because E2E is off the gate. The verifier re-ran lint and typecheck and both produced no errors. | met | `verify.log`, `result.json`, verifier's re-run |

## Files touched

- Changed: `src/App.test.tsx`
- Changes not in the spec: no
- Changes to tests or verification settings: yes, the tests the spec asks for: 4 lines added to `src/App.test.tsx` in the describe "the back arrow on the screens under another", none deleted. No verification settings (`.koba/verify.sh`, `.koba/config.json`, lint, tsconfig, `package.json`) changed, and no assertion was removed.

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- `expect(screen.getByTestId('paste-input')).toBeTruthy()` repeats work, since `getByTestId` already throws when the element is missing. It is harmless and does not weaken the check.
- The colour check uses `toContainEqual`, so it passes when at least one stroke has the colour, not every stroke. This matches the spec ("include") and the settings test. The spec does not ask for every stroke, so the verifier did not raise this as a finding.
- The verifier could not run the mutation check (icon size 20, or another colour) because the sandbox denied the scratch copy. The spec says a prototype failed with size 20, but the verifier did not confirm that. The static reading shows the colour check would catch a change.
- Conditional instructions in the spec: none. There is no branch or record to look for in `.koba/log/`.
- Conflicts with the project's testing rules: none. Unit tests only; the second press of まとめて足す targets a button that is still mounted, so the `fireEvent` rule about unmounted elements does not apply; nothing depends on time.

## Things for a human to check

- None. `human_check` is empty, and the app's code does not change.

## Follow-ups

- `src/App.test.tsx` line 5073: `expect(screen.getByTestId('paste-input')).toBeTruthy()` could be just `screen.getByTestId('paste-input')` (optional cleanup, matches the existing style).
