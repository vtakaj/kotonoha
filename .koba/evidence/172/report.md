# Evidence: spec 172 test the pieces of the praise

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: `human_review: false`, no reasons)
- koba version: v0.11.0-23-gdf5c8a6
- Date and time: 2026-12-27T11:20:47Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/172-test-the-pieces-of-the-praise.patch`; `git diff origin/main...HEAD -- src \| git patch-id --stable` and `git patch-id --stable < patch` | met | The reverse check succeeds. Both patch-id commands print `1e3054a2f77c55d5d5a0be7f53bf26297d4e2d21`, the id the spec names. The diff under `src/` holds only the patch's hunks in `src/LeafBuddy.test.tsx`. |
| AC-2 | The tests of the leaf character pass | `ac2.txt`, plus the verifier's re-run of `npx jest src/LeafBuddy.test.tsx` | met | `ac2.txt` is `Tests:       4 passed, 4 total`, with no `●` line and no `failed`. The re-run on HEAD gave the same result. |
| AC-3 | Only the test file changes outside the files of the spec | `git diff --name-only origin/main...HEAD`, with origin/main at 5d50c41 (also the merge base) | met | The output is `src/LeafBuddy.test.tsx` plus seven files under `.koba/evidence/172/`. Nothing outside the allowed set appears, and no deletions under `.koba/evidence/171/`. |
| AC-4 | Breaks of the app make a test fail; none did before | `ac4.txt` | met | Steps 2–4: `st` prints `1 1`, the new tests give `1 failed, 3 passed`, and the failure is in the new spec 172 test. Step 5: `st` prints `2 2`, the new tests give `1 failed, 3 passed`, and the failure is in the Reduce Motion test. Every old-tests run gives `3 passed, 3 total`. Step 6: the patch id matches AC-1. There is no `.bak/` left in the tree. The final `git status` printed nothing (not written to the file; the spec does not ask for it). |
| AC-5 | The checks pass, and the tests are 1 more | `verify.log`, `result.json` and `baseline.txt` | met | `verify.log` shows lint, type check and unit tests passing, with `Tests: 971 passed, 971 total`. `result.json` has `ok: true`, `exit_code 0` and `head` 3e4ae4d. `baseline.txt` has `Tests: 970 passed` at main 47ecb02. Between 47ecb02 and origin/main (5d50c41) only the spec file and the patch file changed, so 970 still holds as the base count. 971 is 970 + 1. |

## Files touched

- `src/LeafBuddy.test.tsx` (changed; `changed_files` in result.json)
- Changes not in the spec: no. Under `src/` only `src/LeafBuddy.test.tsx` changed, and it matches the patch exactly. Everything else in the branch diff is under `.koba/evidence/172/`.
- Changes to tests or verification settings: yes, the test file the spec names, exactly as the patch: one test added, and the Reduce Motion test gained one assertion (`frames.map(f => f.sparks).filter(n => n > 0)` must equal `[]`) and lost none. `.koba/verify.sh`, `.koba/config.json`, `package.json` and the lint settings did not change. No test was removed, renamed or skipped.

## Screenshots

None (the spec asks for none; E2E is off the gate).

## Verifier's findings

- Weak tests: none serious.
  - The new test checks the scale only on the first frame, and with exact values (`toBe(1)` / `toBe(1.5)`). That is what the criterion asks ("start ... larger").
  - The 36-point drop is checked as an average per wave with `toBeCloseTo(36, 1)`, and each piece must keep going down while it fades. AC-4 step 4 (`FALL = 0`) shows this check fails when the pieces stop floating down.
- Points that could not be checked from the evidence: `git fetch origin` could not reach the remote from the sandbox, so the checks used the local `origin/main` ref (5d50c41).
- Conditional instructions in the spec ("Before this spec"):
  - `grep -c 'testID="praise-buddy"' src/LeafBuddy.tsx` prints `1`, so the run did not need to stop.
  - AC-1 shows the patch applied cleanly and unchanged (the patch ids are identical), so the "patch failed" branch was not taken and no record was needed. `.koba/log/` is empty, which fits that.
- Conflicts with the project's testing rules: none. The new test uses Jest fake timers and is a unit test; there is no E2E flow or screenshot; `render` is awaited; no test presses a button twice.

## Things for a human to check

- **origin/main may be out of date.** `git fetch origin` failed in the sandbox, so every comparison (AC-1, AC-3, AC-4 step 6) used the local ref 5d50c41. If the remote `main` has moved past 5d50c41, re-run AC-1 and AC-3 against it before merging.

## Follow-ups

None
