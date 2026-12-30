# Evidence: spec 207 the app-level test of 例を見る on 続きを言う checks that the model comes first

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: no reasons)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-30T06:33:01Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | The verifier re-ran both checks. `git apply --check -R work-items/207-follow-ups-206.patch` succeeds on the branch. `git diff origin/main...HEAD -- src \| git patch-id --stable` and `git patch-id --stable < work-items/207-follow-ups-206.patch` both print `22ce950a23cfc674c86ab724ebfff8c39c43f103`, the id the spec names | met | Re-run output. The last line of `ac4.txt` has the same id |
| AC-2 | The tests of the changed test file pass | `ac2.txt` holds `Tests:       389 passed, 389 total`, with no `failed` and no `●` lines | met | `ac2.txt` |
| AC-3 | Only the file in Scope changes, and the existing tests change only as listed | `git diff --name-only origin/main...HEAD` prints only `src/App.test.tsx` (the spec and work-item files were already on main through #829). The `test/it/describe` line count prints `0`. The count of removed lines prints `1`, the import line | met | Re-run output |
| AC-4 | The test of the app catches a model shown after the two sentences, which it passed before this spec | `st` prints `5	5` twice. With the new test: 2 failed, 1089 passed of 1091 (the ContinueIt test and the App test of spec 206). With the test from before this spec: 1 failed, 1090 passed (only the ContinueIt test). The final patch id matches AC-1. `.bak/` is gone and `git status` shows only `.koba/evidence/207/` | met | `ac4.txt`, `git status --short --ignored` |
| AC-5 | The checks pass, and the number of tests is the same | `verify.log` shows lint, the type check and the unit tests passing with `Tests: 1091 passed, 1091 total`. `baseline.txt` (main 4d8cc96, exit code 0) also has `Tests: 1091 passed, 1091 total`. `result.json` has `ok: true`, `exit_code: 0` | met | `verify.log`, `baseline.txt`, `result.json` |

## Files touched

- `src/App.test.tsx` (changed)
- Changes not in the spec: no
- Changes to tests or verification settings: yes, the one assertion and the import the spec names in `src/App.test.tsx`. `.koba/verify.sh`, `.koba/config.json`, the jest config and the lint settings are unchanged

## Screenshots

None (nothing visible changes; E2E is off the gate).

## Verifier's findings

- Weak tests: none. The new assertion compares positions inside the `continue-examples` panel with `placeIn` from `lookHelpers.testutil`, which also checks that both nodes sit under that panel. AC-4 shows it fails when the model is moved below the sentences, and that the old test passed in that case
- Points that could not be checked from the evidence: none
- Conditional instructions in the spec: "Before this spec" — the success branch was taken. `git grep -l 'spec 206' origin/main -- src/App.test.tsx` gives 1, `git grep -il 'spec 207' origin/main -- src` gives 0, and the committed diff has exactly the patch id of the patch. `git fetch origin` could not run in the sandbox (no SSH access), so the local origin/main (4d8cc96), which already contains #827, was used
- Conflicts with the project's testing rules: none. The changed test awaits `render`, does not depend on timing, and runs in at most 1.43 s alone

## Things for a human to check

None. Every value in the criteria (389, 1091 / 1089 / 1090, 5 and 5, the patch id) matches the evidence and the verifier's re-runs.

## Follow-ups

None
