# Evidence: spec 177 step progress is recorded

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required (risk in result.json: `src/storage/database.ts`, `src/storage/database.test.ts`, `src/storage/index.ts`, `src/storage/stepProgressRepository.ts`, `src/storage/stepProgressRepository.test.ts` match the rule `src/storage/**`; the change adds database schema version 14)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-28T01:06:51Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Re-ran `git apply --check -R work-items/177-step-progress-recorded.patch` and compared `git patch-id --stable` of `git diff origin/main...HEAD -- src` with that of the patch file | met | Reverse check succeeds; both ids are `41f133af8c622d0442c1fd7d533b11bd84cceef7`, the id the spec names; the last line of `ac4.txt` shows the same id |
| AC-2 | The new tests pass | `ac2.txt`; read the 7 new tests in the diff | met | `ac2.txt`: `Tests: 51 skipped, 7 passed, 58 total`, no `●` and no `failed` (skipped come from `-t "spec 177"`). The tests compare exact values (whole rows with `toEqual`, counts 1 and 3, ISO times, `pragma_table_info` columns, step order `basic, widen, talk, use`, `practised` 2 for `work` and 1 for `daily`) |
| AC-3 | Only the files in Scope change, and the existing tests change only in the version they expect | Re-ran every command of the criterion | met | `git diff --name-only origin/main...HEAD` lists only the 7 `src` files in Scope (spec, work item and patch were already on `origin/main`); no `test(`/`it(`/`describe(` line removed; `database.test.ts` removes exactly 35 lines, all ending in `toBe(13);`; `git grep -l "from './stepProgress'"` prints only `src/stepProgress.test.ts`; `git grep -l stepProgress -- src/App.tsx src/Practice.tsx` prints nothing |
| AC-4 | The tests catch the 8 breaks | `ac4.txt`, break by break against the expected results under step 9 | met | Every `st` prints `1 1`; breaks 2–9 give 2/2/1/3/21/1/1/2 failed of 58 with the expected test names (all 21 for break 6); final patch id matches AC-1; afterwards `git status --short -- . ':!.koba'` is clean and `.bak/` is gone (checked by the verifier) |
| AC-5 | The checks pass, and the tests are 7 more | `verify.log`, `baseline.txt`, `result.json` | met | `verify.log`: lint, type check and unit tests pass, `Tests: 983 passed, 983 total`; `baseline.txt`: `Tests: 976 passed, 976 total`; 983 − 976 = 7; `result.json`: `ok: true`, `exit_code: 0`, head e38ea5d |

## Files touched

- Added: `src/storage/stepProgressRepository.ts`, `src/storage/stepProgressRepository.test.ts`, `src/stepProgress.ts`, `src/stepProgress.test.ts`
- Changed: `src/storage/database.ts`, `src/storage/database.test.ts`, `src/storage/index.ts`
- Changes not in the spec: no (the diff has the patch's exact patch id)
- Changes to tests or verification settings: existing tests in `src/storage/database.test.ts` change only in the version they expect (35 lines, 13 to 14), as the spec lists; no change to `.koba/verify.sh`, `.koba/config.json`, `package.json` or lint settings

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests: none that block. "a scene or step that is not an id is refused and writes nothing" uses `rejects.toThrow()` without checking the message; it still ends with `list()` equal to `[]`, and break 4 shows it catches the bug.
- Points that could not be checked from the evidence: the pre-checks of "Before this spec" are not recorded in the evidence folder; the verifier checked them on `origin/main` (`STEPS` once, `SCHEMA_VERSION = 13;` once, `step_progress` 0) and the exact patch id shows the patch applied cleanly.
- Conditional instructions in the spec: the stop-and-record branch of "Before this spec" was not taken (the patch applied and version 14 was free); no record was needed.
- Testing rules: unit tests only, no timing dependence (explicit `Date`s), each new test 0–5 ms; every changed existing test is named (#174).

## Things for a human to check

- The schema change is irreversible: version 14 adds the table `step_progress` (key `sceneId`, `stepId`), whose rows hold the ids `work`/`daily` and `basic`/`widen`/`talk`/`use`. Renaming one of them later needs a mapping. `result.json` also flags human review because files under `src/storage/**` changed.
- The spec's "Decisions for a human" are still open: no hook in the practices yet (specs 178 and 181 add it); what counts as a mark for 表現を広げる; whether a count and the last time are enough instead of one row per practice.
- Spec 176's AC-3 `git grep -l "from './paths'"` line will also list `src/stepProgress.ts` and `src/stepProgress.test.ts` if it is checked again after this merge.

## Follow-ups

- None
