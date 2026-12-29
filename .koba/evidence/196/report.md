# Evidence: spec 196 tests for the follow-ups of specs 190, 191 and 194

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json, no reasons)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-29T17:13:32Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Ran `git apply --check -R` on the patch, and compared `git diff origin/main...HEAD -- src \| git patch-id --stable` with the patch-id of the patch file | met | Reverse check passes. Both ids are `7beb826681bd96a0f6683a1dcd8d52e04d1de1ea`, which is the id the spec gives. `ac1.txt` shows the same. |
| AC-2 | The changed tests pass | `ac2.txt`, plus the verifier's own run of the four test files | met | `ac2.txt` holds `Tests: 185 passed, 185 total` and no failures. The verifier's run also gave 4 suites and 185 tests passed. |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | Ran every command of AC-3 again | met | `--name-only` lists only the four Scope files. The spec, work item and patch are already on origin/main (5d861e1), so they are not in the diff. Removed test names: 2. Added test names: 2. Removed lines per file: typography 7, colors 5, ProgressBar 1, Practice 0. All match the spec and `ac3.txt`. |
| AC-4 | The tests catch each of the eight breaks | `ac4.txt` against the expected results under step 9 | met | Steps 2 to 9 each print `st` as `1 1`. Every run has 1066 tests. Steps 2, 3, 5, 6 and 7: 1 failed, 1065 passed, and the failing test is the named one. Step 4: 2 failed (the colors test and App.test.tsx "the phrase sets screen › the tags on the cards"). Steps 8 and 9: 2 failed (both spec 161 tests). The patch-id after step 10 matches AC-1. `.bak/` is gone, and `git status -- . ':!.koba'` prints nothing. |
| AC-5 | The checks pass, and the number of tests is the same | `verify.log` and `baseline.txt` | met | `baseline.txt` (main 5d861e1, exit 0): `Tests: 1066 passed, 1066 total`. `verify.log`: lint, type check and unit tests ran, with `Tests: 1066 passed, 1066 total`. `result.json` has ok=true and exit_code 0. |

## Files touched

- Changed: `src/Practice.test.tsx`, `src/design-system/components/ProgressBar.test.tsx`, `src/design-system/tokens/colors.test.ts`, `src/design-system/tokens/typography.test.ts`
- Changes not in the spec: no (the diff is exactly the patch; the patch-ids match)
- Changes to tests or verification settings: tests yes, as the spec lists (one check gets stricter: `TRACK_HEIGHT` must equal 6; the other changes add assertions). Verification settings: no (`.koba/`, `package.json` and the lint settings are unchanged)

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak test: `src/design-system/tokens/typography.test.ts`: for the hit samples the test only checks `written(t).length > 0`, not which part matched. This is enough to show the scan flags them, but a sample could pass for the wrong reason. Minor.
- Weak test: `src/design-system/tokens/colors.test.ts`: the five pinned ratios are the values the test's own formula prints. The spec says this openly under "Decisions for a human" (3.38, not 3.37). The values do not copy production code, but they are not independent of the formula either.
- Conditional instruction "Before this spec": the instruction is to stop and write a record if `git apply --check` fails. The patch was made on `3c15599`, but the branch sits on `5d861e1`. The "check succeeds" branch was taken: the branch's patch-id equals the patch's, `git apply --check -R` passes, and `git grep -l 'spec 196' origin/main -- src` prints 0. No record was needed. No evidence file keeps the output of the pre-check itself, but the result shows it held.
- `git fetch origin` could not reach the remote from the sandbox; the checks used the local `origin/main` at 5d861e1.
- Conflicts with the project's testing rules: none. All durations of the changed tests are between 1 ms and 42 ms.

## Things for a human to check

- The tag ratio for sticker1 is pinned at 3.38, while spec 191 and #786 say 3.37. The test follows the measured value, as the spec decided ("Decisions for a human"). Merging accepts this.

## Follow-ups

- In `src/design-system/tokens/typography.test.ts` (spec 196), the hit samples only check that something matched (`length > 0`). Checking the expected matched text for each sample would stop a sample from passing on an unintended match.
