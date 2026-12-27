# Evidence: spec 172 test the pieces of the praise

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: reject
- Human approval: not required (risk in result.json: `human_review: false`, no reasons)
- koba version: v0.11.0-23-gdf5c8a6
- Date and time: 2026-12-27T11:20:00Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Ran `git apply --check -R` on the patch and compared the patch ids | met | The reverse check succeeds. `git diff origin/main...HEAD -- src \| git patch-id --stable` gives `1e3054a2f77c55d5d5a0be7f53bf26297d4e2d21`. The patch gives the same id, and so does the spec. The last line of `ac4.txt` (step 6) has the same id. |
| AC-2 | The tests of the leaf character pass | `ac2.txt` and a re-run of `npx jest src/LeafBuddy.test.tsx` | met | `ac2.txt` holds `Tests:       4 passed, 4 total`, with no `●` lines and no `failed`. The verifier's re-run also shows 4 passed. |
| AC-3 | Only the test file changes outside the files of the spec | `git diff --name-only origin/main...HEAD` | not met | Besides `src/LeafBuddy.test.tsx` and the files under `.koba/evidence/172/`, the output lists `.koba/evidence/171/ac2-names.txt`, `.koba/evidence/171/ac2.txt` and `.koba/evidence/171/ac4.txt`. Commit 79b385e "Prune the evidence of merged specs" deletes them. The criterion says the command prints "only" the listed files. |
| AC-4 | Breaks of the app make a test fail; none did before | `ac4.txt` against the expected results of steps 2 to 6 | met | `st` prints `1 1` in steps 2 to 4 and `2 2` in step 5. With the new tests, each step has 1 failed and 3 passed. The failing test is the new spec-172 test in steps 2 to 4 and the Reduce Motion test in step 5. With the old tests, each step has 3 passed. The step 6 patch id equals AC-1's. The `git status` from step 6 is not saved to the file, but the verifier ran `git status --short -- . ':!.koba'` and it prints nothing. `.bak/` is gone. The `sed` patterns match the current lines of `src/Celebration.tsx` (lines 51, 100, 109, 154). |
| AC-5 | The checks pass, and the tests are 1 more | `verify.log` and `baseline.txt` | met | `verify.log` has lint, type check and unit tests passing with `Tests: 971 passed, 971 total`. `baseline.txt` has `Tests: 970 passed`, exit code 0, taken at main 47ecb02. Between 47ecb02 and the merge base 5d50c41, only the spec and the patch file changed (no tests), so 970 is a valid baseline. 970 + 1 = 971. |

## Files touched

- `src/LeafBuddy.test.tsx` (changed; `changed_files` in result.json)
- Changes not in the spec: yes. Commit 79b385e deletes `.koba/evidence/171/ac2-names.txt`, `ac2.txt` and `ac4.txt`. It looks like koba's routine pruning of the evidence of merged specs (earlier commits with the same message, such as c0f8987 for spec 170, reached main the same way through a spec branch). The app and the tests are not affected.
- Changes to tests or verification settings: yes, the test file the spec names, exactly as the patch (one test added, the Reduce Motion test checks every frame, a 30000 ms limit on the new test from #727). `.koba/verify.sh`, `.koba/config.json`, `package.json` and the lint settings are unchanged.

## Screenshots

None (the spec asks for none; E2E is off the gate).

## Verifier's findings

- Weak tests: none that block the merge. The new test compares exact expected values: the number of pieces `sparks * waves`, the starting scale 1 or 1.5, an average end of about 36 per burst, and for each piece a fall that never goes up and ends near opacity 0. The Reduce Motion test checks that no frame has a piece, with `toEqual([])` over every kept frame. The values 1.5 and 36 come from #720 and match `grow` and `FALL` in `src/Celebration.tsx`.
- Points that could not be checked from the evidence: the output of the pre-check of "Before this spec" is not in the evidence. `git fetch` could not reach the remote; the local `origin/main` ref was used.
- Conditional instructions in the spec:
  - "If `grep -c` does not print `1`, stop": `grep -c 'testID="praise-buddy"' src/LeafBuddy.tsx` prints `1`, so the run did not need to stop.
  - "If `git apply --check` fails, stop and write a record": the change is exactly the patch (AC-1), so the no-record branch was taken.
- Conflicts with the project's testing rules: none.

## Things for a human to check

- **AC-3:** decide whether koba's routine deletion of `.koba/evidence/171/*` (commit 79b385e "Prune the evidence of merged specs") may ride on this branch. If it may, this run is otherwise a pass. If not, move commit 79b385e off the branch or onto main separately, then run AC-3 again.

## Follow-ups

- koba / spec template: an AC-3-style criterion ("only these files change") breaks whenever the "Prune the evidence of merged specs" commit lands on a spec branch. Either let the criterion allow deletions under `.koba/evidence/<other id>/`, or make the prune its own commit on main.
- `specs/172-test-the-pieces-of-the-praise.md`, AC-4 step 6: the `git status --short` result is not written to `ac4.txt`, so the "nothing left changed" check leaves no evidence. Pipe it with `tee -a` like the patch id.
