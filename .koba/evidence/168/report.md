# Evidence: spec 168 assert the exact dot count of the fireworks

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json, with no reasons)
- koba version: v0.11.0-23-gdf5c8a6
- Date and time: 2026-12-27T03:31:51Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Reverse apply check and patch-id comparison | met | `git apply --check -R work-items/168-exact-dot-count.patch` succeeded. `git diff origin/main...HEAD -- src \| git patch-id --stable` and `git patch-id --stable < work-items/168-exact-dot-count.patch` both print `95af93e38e184c05c59bfa85691595574c8b8b16`, the id the spec names. The last line of `ac4.txt` records the same id. |
| AC-2 | The test of spec 167 passes with the exact count | `ac2.txt`, the test itself, and the `grep -c` | met | `ac2.txt` holds `Tests: 361 skipped, 1 passed, 362 total` and no `●` failure line; the verifier ran the test again with the same result. `grep -c "toHaveLength(32);" src/App.test.tsx` prints `1`. The assertion is `toHaveLength(32)` with a literal 32 and the comment the spec gives. |
| AC-3 | Only the test file changes outside the files of the spec | Changed file names and numstat | met | `git diff --name-only origin/main...HEAD` lists only `src/App.test.tsx` (the spec and work-item files were already merged in #706; the evidence folder is untracked). `--numstat -- src` prints `2	1	src/App.test.tsx`. |
| AC-4 | A change of the number of dots makes the test fail, which it did not before | `ac4.txt` | met | Each break shows `1	1	src/celebrationSizes.ts`. 15 dots: new test 1 failed (`Expected length: 32`, `Received length: 30`), old test 1 passed. One burst: new test 1 failed (`Received length: 16`), old test 1 passed. The patch id at the end matches AC-1. No `.bak/` is left and `git status --short -- . ':!.koba'` prints nothing (not written to `ac4.txt`; the spec does not ask for it there). |
| AC-5 | The checks pass, and the tests are as many as before | `verify.log` against `baseline.txt` | met | `verify.log`: lint, type check and unit tests pass, `Tests: 965 passed, 965 total`. `baseline.txt` (koba-run at f1594a7, exit code 0): `Tests: 965 passed, 965 total`. `result.json`: `ok: true`, `exit_code: 0`. |

## Files touched

- `src/App.test.tsx` (changed: one assertion and a comment line)
- Changes not in the spec: no
- Changes to tests or verification settings: yes — the one assertion the spec names, from `toBeGreaterThan(0)` to `toHaveLength(32)` (stricter). `.koba/verify.sh`, `.koba/config.json`, `package.json` and the lint settings are unchanged.

## Screenshots

None (the spec asks for none).

## Verifier's findings

- Weak tests: none. The expected value is a literal 32, not computed from `CELEBRATIONS`; the test is not skipped or conditional; AC-4 shows it fails when the dot count changes.
- Points that could not be checked from the evidence: none. `git fetch origin` could not run in the sandbox (no network), so the checks used the local `origin/main` ref.
- Conditional instructions in the spec: "Before this spec" — `grep -c "const celebrationOf"` prints `1` and the branch diff has the patch's id, so the patch applied cleanly and the success branch was taken; no record was needed and none exists.
- Conflicts with the project's testing rules: none (unit test with Jest fake timers; no E2E flow or screenshot added).

## Things for a human to check

- None. The spec's `human_check` is empty; the change is one test assertion (`toHaveLength(32)`), and the value 32 matches `CELEBRATIONS.milestone` (16 dots × 2 bursts) for the first-completion scene the test reaches.

## Follow-ups

- None
