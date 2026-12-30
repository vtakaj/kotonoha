# Evidence: spec 203 the follow-up of spec 202 (new cores are no split cores; be-out gets a new core)

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-30T04:08:43Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | The reverse `git apply --check -R` of the patch, and the patch id of the branch against the patch id of the patch file | met | The verifier re-ran both. The reverse check succeeded. `git diff origin/main...HEAD -- src \| git patch-id --stable` and `git patch-id --stable < work-items/203-follow-ups-202.patch` both print `df1e72cb7b71804279fc53b80a8a96cfd70182d3`, the id the spec names. `ac1.txt` records the same. |
| AC-2 | The tests of the changed file pass | The changed test file run alone | met | `ac2.txt` holds `Tests:       5 passed, 5 total`, with no `●` lines and no `failed`. The verifier's own run gave the same 5 passed. |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | Which files changed, whether any test was added or renamed, and how many lines were removed | met | `ac3.txt` lists only `src/phraseSets/chunkExtensions.test.ts` and `src/phraseSets/chunkExtensions.ts`, with test lines `0` and removed lines `2`. `git diff --stat origin/main...HEAD` agrees. The 2 removed lines are the `be-out` line and the last line of the comment on `from`. The spec and work-item files were already on main in 9d21242. |
| AC-4 | The tests catch a new core that is a split core of the pattern's phrases | Breaking the data in steps 2 and 3, the `st` counts, and the patch id after the data was put back | met | `ac4.txt` has `1	1` for each step. Each run reports `FAIL src/phraseSets/chunkExtensions.test.ts` with the named test and `Tests: 1 failed, 1079 passed, 1080 total`, and the file ends with the AC-1 patch id. `.bak/` is gone and `git status` shows only the untracked evidence folder. Step 4's `git status` output is not saved in `ac4.txt`; the verifier checked it. |
| AC-5 | The checks pass, and the number of tests is the same | `.koba/verify.sh` passing, and the test count against the baseline | met | `verify.log` shows lint, the type check and the unit tests passing, with `Tests: 1080 passed, 1080 total`. `baseline.txt` (main 9d21242, exit 0) also shows `Tests: 1080 passed, 1080 total`. `result.json` has `ok: true` and `exit_code: 0`. |

## Files touched

- `src/phraseSets/chunkExtensions.test.ts` (changed)
- `src/phraseSets/chunkExtensions.ts` (changed)
- Changes not in the spec: no. The diff is exactly the patch: one assertion and one comment added in the test file, and in `chunkExtensions.ts` the `be-out` entry and the comment on `from` changed.
- Changes to tests or verification settings: one assertion added to the test listed in the spec ("33 extensions build on a sentence in one block of their pattern … (spec 202)"). `.koba/`, `package.json` and the lint settings are unchanged. No test was removed, skipped or loosened.

## Screenshots

None (nothing visible changes; the spec asks for none).

## Verifier's findings

- Weak tests: none found. The new assertion compares against an explicit `[c.id, false]`, and the tests catch both break cases of AC-4 (the `be-out` core as spec 202 had it, and a split core of `takes-about`).
- Points that could not be checked from the evidence: step 4's `git status` output is not saved in `ac4.txt`; the verifier checked it directly. `git fetch origin` could not be run in the sandbox (no SSH access); the local `origin/main` at 9d21242 includes the base `2affd2c` the patch was made on, and the patch id agrees.
- Conditional instructions in the spec: "Before this spec" (if `git apply --check` fails, stop and write a record) — the patch applied, so the record branch was not taken. The matching patch id and the successful reverse apply check show it. Nothing is under `.koba/log/`.
- Testing rules: unit test only, no E2E or screenshot; the whole test file runs in 0.186 s.

## Things for a human to check

- The changed extension of `I'll be out ~` (spec 203's `human_check`): it is now **I'll be out of the office next Monday.** (core `I'll be out of the office`, chunk `next Monday`, Japanese 来週の月曜は会社にいません), in place of `I'll be out tomorrow morning.` Check that it is natural, that the Japanese says the same, and that `I'll be out of the office` counts as a new core. The spec raises one doubt: this core is the split core `I'll be out` of spec 200 made longer by `of the office`. If that is not acceptable, the spec's alternative ("Decisions for a human") keeps the old sentence with a `splitOf` field instead.
- Nothing the learner sees changes: nothing in the app reads `chunkExtensions.ts`.

## Follow-ups

None
