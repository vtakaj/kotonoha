# Evidence: spec 138 test hardening for specs 132, 133, 134 and 137

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-25T02:05:05Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Re-ran `git apply --check -R work-items/138-test-hardening-2.patch` on HEAD. Compared the patch-id of `git diff origin/main...HEAD -- src` with the patch-id of the patch file. | met | The reverse check succeeds. Both patch-ids are `78112eb69aeb78c7df20c86f21172088ecbac7e7`, the value in the spec. origin/main is `29a903b`, which is the merge of #571, so spec 136 is in main as the spec requires. |
| AC-2 | The changed tests pass | Re-ran `npx jest src/App.test.tsx src/phraseSets/chunkSwaps.test.ts` and read `ac2.txt`. Searched both files for `.skip`, `.only`, `xit` and `xtest`. | met | Exit 0, `Tests: 322 passed, 322 total`, the same line as in ac2.txt. No test in either file is skipped or focused. |
| AC-3 | Only the files in Scope change | Ran `git diff --name-only origin/main...HEAD` and `git status`. | met | The diff lists only `src/App.test.tsx` and `src/phraseSets/chunkSwaps.test.ts`. The spec, the work item and the patch came in earlier through #572, and the only untracked files are in `.koba/evidence/138/`. |
| AC-4 | The changed tests catch a broken app | Re-ran steps 1 to 3, then restored with `git checkout HEAD -- ...`. Read `ac4.txt`. | met | With the new tests: `5 failed, 317 skipped, 322 total`. With the merge-base tests: `1 failed, 317 skipped, 4 passed`, and the one failure is the spec 132 notice test. After the restore the patch-id is `78112eb…` again and `git status --short -- . ':!.koba'` prints nothing. ac4.txt holds the same lines. |
| AC-5 | The checks pass, and no test is added or removed | Re-ran `.koba/verify.sh`, read `verify.log`, and looked through the diff for added or removed `test(` / `it(` lines. | met | Lint, type check and unit tests all pass (exit 0), with `Tests: 826 passed, 826 total`, the same as verify.log. The diff adds or removes no test, so origin/main (the merge base) also has 826. |

## Files touched

- Changed: `src/App.test.tsx`, `src/phraseSets/chunkSwaps.test.ts`
- Changes not in the spec: no (the committed change is exactly the patch; the patch-ids match)
- Changes to tests or verification settings: yes, the two test files, as the spec asks. Every change adds checks; none removes an assertion. `.koba/verify.sh`, `.koba/config.json`, lint and Jest settings, and `package.json` are not touched

## Screenshots

None (the spec asks for none; E2E is off the gate).

## Verifier's findings

- Weak tests
  - `chunkSwaps.test.ts`, "a number swap says…": the new guard only checks that at least one `number` swap exists. That is what the spec asks for, and it stops the loop from passing with nothing in it, but it does not pin how many number swaps there should be.
  - `App.test.tsx`, the spec 132 notice test: the only new things are a comment and a check for `end-today`. As the spec says (and AC-4 step 3 confirms), this adds no new detection; it records what the test guards.
- Points that could not be checked from the evidence: none
- Conditional instructions in the spec
  - "If the patch does not apply, stop and write a record": the patch applied (the patch-id on HEAD matches), so no record was written.
  - AC-4 step 5, the restore with `git checkout HEAD -- …`: ac4.txt says the change was not committed yet when the implementer ran it, so checking out HEAD would have dropped it; the files were checked out and the patch re-applied instead. The commit `d89e753` carries the patch-id `78112eb…`, and the verifier ran the step against the committed HEAD exactly as the spec writes it.
- Conflicts with the project's testing rules: none. No criterion asks for E2E or a screenshot; the spec 133 loop finds the button again on each step, so the `fireEvent` rule does not apply; the spec names all 5 tests it changes (issue #174).

## Things for a human to check

- None. `human_check` is empty, and nothing a user sees changes; only tests changed.

## Follow-ups

- `.koba/evidence/138/ac4.txt` shortens the name of the failed spec 133 test to "…; ... (spec 133)" instead of giving it in full. The evidence would be easier to match if it gave the full names, as AC-4 step 4 asks.
