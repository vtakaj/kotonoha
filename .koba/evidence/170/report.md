# Evidence: spec 170 harden the tests of the praise mark

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: `human_review: false`, no reasons)
- koba version: v0.11.0-23-gdf5c8a6
- Date and time: 2026-12-27T07:06:34Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | The reverse apply check, and the patch id of the branch diff against the patch file | met | `git apply --check -R work-items/170-harden-the-praise-mark-tests.patch` succeeded. `git diff origin/main...HEAD -- src \| git patch-id --stable` and `git patch-id --stable < work-items/170-harden-the-praise-mark-tests.patch` both print `75a5b56015c9923d0d3048ee769d98887ba942c3`, the id the spec names. The last step of `ac4.txt` also records that id. |
| AC-2 | The two tests of spec 169 pass | `ac2.txt` | met | `ac2.txt` holds `Tests: 2 passed, 2 total` and no `●` line. The verifier re-ran `npx jest src/PraiseMark.test.tsx` and got the same result. |
| AC-3 | Only the test file changes outside the files of the spec | The files changed since `origin/main` (local 0796e25) | met | `git diff --name-only origin/main...HEAD` prints only `src/PraiseMark.test.tsx`. The spec, work item and patch files reached main earlier through #714, so they are not in this diff. `result.json` gives `changed_files: ["src/PraiseMark.test.tsx"]`. |
| AC-4 | Breaking the vein, stem or radius makes the test fail, and a failing fireworks test leaves no fake timers; none of this held before | `ac4.txt` against the expected output of steps 2 to 6 | met | `st` prints `1 1` for each of the four breaks. Vein, stem and radius: 1 failed and 1 passed with the new tests (the mark test fails), 2 passed with the old tests. Timers: 1 failed and 2 passed with the new tests (the fireworks test fails), 2 failed and 1 passed with the old tests (the fireworks test and the probe). The patch id is the AC-1 id. `.bak/` is gone and `git status` shows only the evidence folder. |
| AC-5 | The checks pass, and the tests are as many as before | `verify.log` against `baseline.txt` | met | Both have `Tests: 967 passed, 967 total` and 58 suites passed. `baseline.txt` was taken on 0796e25 with exit code 0. `result.json` gives `ok: true` and `exit_code: 0` at HEAD 178e2ac. |

## Files touched

- Changed: `src/PraiseMark.test.tsx`
- Changes not in the spec: no. With `git diff -w`, the only changes are the disc check (`[r, fill]` equals `[17, palette.accent]`), the stem and vein assertions with their comment, and `try` / `finally`. No test was added, removed or renamed.
- Changes to tests or verification settings: yes, the test file named in the spec, made stricter. `.koba/`, `package.json` and the lint settings are unchanged.

## Screenshots

None (the spec asks for none; E2E is off the gate).

## Verifier's findings

- Weak tests: none found. The expected values (`M24 6V11` in `palette.leafTurning`, `M24 43V47.5` in `palette.ground`, `r={17}`) match lines 27, 31 and 33 of `src/PraiseMark.tsx`. `ac4.txt` shows that each assertion fails when the app is broken. If a path is not found, `find(...)?.props.stroke` gives `undefined`, so the test fails rather than passing silently.
- Points that could not be checked from the evidence: `git fetch origin` could not run in the sandbox (no SSH keys), so `origin/main` is the local 0796e25. All checks were made against that ref.
- Conditional instructions in the spec: in "Before this spec", `grep -c 'testID="praise-leaf"' src/PraiseMark.tsx` printed `1` and `git apply --check` succeeded, so the normal branch was taken: the patch went in unchanged and no record was needed. `.koba/log/` has no record for 170.
- Conflicts with the project's testing rules: none. Time-dependent behaviour uses Jest fake timers; the probe was not kept.

## Things for a human to check

- Because `git fetch origin` could not run in the sandbox, nobody confirmed that `origin/main` has not moved past 0796e25. If main has moved, run AC-1 and AC-3 of spec 170 again against the new `origin/main` before merging.

## Follow-ups

- None
