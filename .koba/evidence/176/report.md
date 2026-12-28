# Evidence: spec 176 the chosen scene is kept

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: required (`src/storage/settingsRepository.ts`, `src/storage/settingsRepository.test.ts`, which match the rule `src/storage/**`; the spec adds the new settings key `pathScene`, which it lists as irreversible)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-28T00:43:47Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | The reverse apply check and the patch ids | met | The verifier re-ran both. `git apply --check -R work-items/176-chosen-scene-kept.patch` succeeds. `git diff origin/main...HEAD -- src` and the patch file give the same patch id, `a3fc10ed548eba5e5a73933842677da53b2553ff`, which is the id the spec states. `origin/main` is 9ab7402, the spec merge, so the `src` diff against it is only this patch. The same id is also the last line of `ac4.txt` (step 8). |
| AC-2 | The new tests pass | `ac2.txt` | met | The file holds `Tests: 18 skipped, 5 passed, 23 total`, with no `●` and no `failed`. The 18 skipped are the other tests in the two files, left out by `-t "spec 176"`. All 5 new tests compare exact values (`toEqual`, `toBe`, `not.toContain`, `toHaveLength`, `rejects.toThrow`). |
| AC-3 | Only the files in Scope change | The changed files, removed test lines, and who imports `./paths` | met | `git diff --name-only origin/main...HEAD` lists only the 4 `src` files in Scope. The spec and work-item files were already on `origin/main` through the spec PR. The unit-test diff removes no `test(` or `describe(` line. The 2 deleted lines in `src/paths.test.ts` are import lines that were widened. `git grep -l "from './paths'" -- src` prints only `src/paths.test.ts`. No `App.tsx`, `database.ts` or `package*.json` is changed. |
| AC-4 | The tests catch each of the six breaks | `ac4.txt` | met | `st` printed `1 1` for each of steps 2 to 7. Each run had 23 tests. The failed counts are 2, 1, 1, 1, 1 and 2, and the failing test names are the ones the spec expects for each step, including the spec 175 test in step 7. Step 8's patch id matches AC-1. `git status` is clean and `.bak/` is gone. |
| AC-5 | The checks pass, and the tests are 5 more | `verify.log` against `baseline.txt` | met | `baseline.txt` (9ab7402, exit 0): `Tests: 976 passed, 976 total`. `verify.log`: lint, type check and unit tests pass with `Tests: 981 passed, 981 total`, 5 more. `result.json` shows `ok: true`, `exit_code: 0`, head 66ccda3, and no uncommitted files. |

## Files touched

- `src/paths.ts`, `src/paths.test.ts`, `src/storage/settingsRepository.ts`, `src/storage/settingsRepository.test.ts` (changed)
- Changes not in the spec: no. The diff is exactly the patch
- Changes to tests or verification settings: no. `.koba/`, the lint settings, `package.json` and the jest config are not changed; no existing test is changed (only two import lines in `src/paths.test.ts` were widened)

## Screenshots

None. The spec asks for none (E2E is off the gate, and there is no screen change).

## Verifier's findings

- Weak tests: none found. The tie case (17 of 27 said, so 10 against 10, gives `work`) and the switch case (18 said gives `daily`) both use exact values. The storage test checks the row next to `patternScene`, the row count, and that bad values are refused with nothing written.
- Points that could not be checked from the evidence: step 8's `git status --short` result was not written to `ac4.txt`; the verifier checked it directly and the tree is clean.
- Conditional instructions in the spec: "Before this spec" says to stop and write a record if `git apply --check` fails. The patch was applied unchanged (the patch id matches the patch file), so the fallback branch was not taken and no record was needed; `.koba/log/` does not exist.
- Conflicts with the project's testing rules: none. No E2E flow or screenshot is asked for; no fake timers are needed. Each of the 5 new tests took 0 to 1 ms.

## Things for a human to check

- Spec 176 adds a new settings key, `pathScene`, which holds the scene id of 今日の練習 (`work` or `daily`). Once saved on a device, renaming a scene id needs a mapping, or the choice falls back to the recommended scene. This is why `src/storage/**` needs human approval.
- The spec's "Decisions for a human" are still open:
  - "Said" counts one 言えた on any sentence of the pattern, not the turned leaf of 今日のひとこと目.
  - The recommended scene counts patterns left, not the share left, so 仕事 stays recommended until 18 of its 27 patterns are said.
  - The recommended scene is worked out each time, not saved, so with nothing chosen it can change by itself.
- No screen uses the new functions yet; specs 178 and 180 do.

## Follow-ups

- None
