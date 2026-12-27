# Evidence: spec 172 test the pieces of the praise

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: `human_review: false`, no reasons)
- koba version: v0.11.0-23-gdf5c8a6
- Date and time: 2026-12-27T11:00:58Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/172-test-the-pieces-of-the-praise.patch` and the patch-id comparison | met | The reverse check succeeds on the branch. `git diff origin/main...HEAD -- src \| git patch-id --stable` and `git patch-id --stable < work-items/172-...patch` both print `f7378c64fa254a417adf5e6096c2a816a803bb2e`, the id the spec names. `ac4.txt` step 6 records the same id. |
| AC-2 | The tests of the leaf character pass | `.koba/evidence/172/ac2.txt` and a re-run of the tests | met | `ac2.txt` holds `Tests: 4 passed, 4 total` and has no `●` lines and no `failed`. The verifier's own re-run of `npx jest src/LeafBuddy.test.tsx` also gives 4 passed. |
| AC-3 | Only the test file changes outside the files of the spec | `git diff --name-only origin/main...HEAD` | met | It prints only `src/LeafBuddy.test.tsx`. The merge base is origin/main `47ecb02`, which already holds the spec and work-item files. The evidence folder is untracked. |
| AC-4 | Breaks of the app make a test fail; none did before | `.koba/evidence/172/ac4.txt` | met | `st` printed `1 1` in steps 2 to 4 and `2 2` in step 5. Steps 2 to 4 with the new tests: 1 failed, 3 passed, and the failure is the new spec 172 test. Step 5 with the new tests: 1 failed, 3 passed, and the failure is the Reduce Motion test. Every step with the old tests: 3 passed, 3 total. Step 6 gives the AC-1 patch id. `git status --short` shows only `.koba/evidence/172/`, and there is no `.bak/` left. |
| AC-5 | The checks pass, and the tests are 1 more | `.koba/evidence/172/verify.log` and `.koba/evidence/172/baseline.txt` | met | `baseline.txt` was written by koba-run on the untouched branch at `47ecb02` and exited 0 with `Tests: 970 passed`. `verify.log` shows lint, type check and unit tests passing with `Tests: 971 passed, 971 total`, which is 1 more. `result.json` reports ok, exit_code 0, and `src/LeafBuddy.test.tsx` as the only changed file. |

## Files touched

- `src/LeafBuddy.test.tsx` (changed)
- Changes not in the spec: no. The only committed change to code is `src/LeafBuddy.test.tsx`, and it is exactly the patch (the patch ids match).
- Changes to tests or verification settings: yes, the test file the spec names: one test added (spec 172), the Reduce Motion test now checks every frame. Nothing changed in `.koba/verify.sh`, `.koba/config.json`, the lint settings or `package.json`; no test was removed or renamed.

## Screenshots

None (the spec asks for none; E2E is off the gate).

## Verifier's findings

- Weak tests: none that block the merge. The new test compares against the literal values the criterion names (scale 1 and 1.5, an average end of 36, opacity going to about 0), not values read from the implementation. The step 2 to 4 breaks in `ac4.txt` show that it catches a wrong scale and a missing float. It does not use skip or run only under a condition.
- Points that could not be checked from the evidence: none. `git fetch origin` could not run in the sandbox; the local `origin/main` ref (`47ecb02`) was used.
- Conditional instructions in the spec:
  - "If `grep -c` does not print `1`, stop": spec 171 is merged (`62f75e6` is in the history), so the go-ahead branch applies.
  - "If `git apply --check` fails, stop and write a record": the patch went in unchanged, which the AC-1 patch-id match shows, so the success branch was taken and no record was required.
- Conflicts with the project's testing rules: none. Time-dependent behaviour is tested with Jest fake timers, no E2E or screenshot is asked for, and `render` is awaited.

## Things for a human to check

- None. The spec's `human_check` is empty (tests only). The values in the criteria agree with the app: 1.5 and 1 match `grow` at `src/Celebration.tsx:109`, 36 matches `FALL` at `src/Celebration.tsx:154`, and the test counts 970 → 971 match `baseline.txt` and `verify.log`.

## Follow-ups

- None
