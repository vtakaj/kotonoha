# Evidence: spec 033 The E2E flows with the default set

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required (the change touches `src/storage/**`: `src/storage/database.test.ts`, `src/storage/e2eOptions.test.ts`, `src/storage/e2eOptions.ts`, `src/storage/openDatabase.test.ts`, `src/storage/openDatabase.ts`, `src/storage/phraseSets.ts`)
- koba version: v0.11.0
- Date and time: 2026-12-16T09:25:40Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | A new database can skip the default set | `src/storage/database.test.ts` "a new database can skip the default set" | met | The test compares `user_version` with a plain database, expects `rows(skipped)` to be `[]`, and checks that the plain call and the `{ skipDefaultSet: false }` call both have `toHaveLength(BOTH_SETS)`. It passed in the verifier's rerun (jest JSON). "More than 0" is only implied by `BOTH_SETS`, which is computed from the set data (see Weak tests). |
| AC-2 | The option does not change an existing database | Same file, "skipping does not touch an existing database" | met | (a) A prepared database still has `BOTH_SETS` rows after the call with the skip option. (b) Two databases are built with the version 1 schema written out in the test. Their `user_version` and their sorted `native\|target\|setId` keys are compared. The old code (an unconditional early return, as in b117a7c) would fail this test, because only the plain database would get the chunk set. The test seeds 2 phrases where the criterion says 1, which is harmless. It passed. |
| AC-3 | The launch argument is read on iOS only | `src/storage/e2eOptions.test.ts` "the launch argument is read on iOS only" | met | It covers all 5 truthy and 7 falsy values listed, and on `'android'` it checks that `get` is not called. It also checks the key name. It passed. |
| AC-4 | The launch argument reaches `prepareDatabase` | `src/storage/openDatabase.test.ts` "the launch argument reaches prepareDatabase" | met | `expo-sqlite`, `react-native` and `./phraseSets` are mocked. On iOS the call is `toHaveLastBeenCalledWith(db, { skipDefaultSet: true })`. On android the option is `{ skipDefaultSet: false }` and `Settings.get` is not called. It passed. |
| AC-5 | The nine flows ask for the argument, and only that changed | The greps and the diff check on all nine flows | met | Each flow has 1 `clearState: true` line and 1 argument line. There are 0 deleted lines. The only added lines are the two allowed ones, placed right after `clearState: true`. |
| AC-6 | The new flow is as rule 5 says | The greps on `e2e/default-set.yaml` | met | The counts are 1 (`clearState: true`), 0 (`arguments`), 1, 1, 1. |
| AC-7 | No screen file changes, no dependency added, no test removed | The `git diff` commands from the spec | met | The screen files, package files, `app.json` and `.koba/e2e-ios.sh` show no change. The `-G` lists contain only `database.test.ts` and `App.test.tsx`, which have only added lines, plus the two new test files. No deleted line matches `it`, `test` or `describe`. |
| AC-8 | The checks pass | `verify.log` (result.json head = 1864aef = HEAD), plus the verifier's own rerun of `npm run verify` | met | Lint and the type check passed. The unit tests show 22 suites and 283 tests, all passed, in both the log and the rerun. |
| AC-9 | A new install shows the default set | `src/App.test.tsx` "a new install shows the default set" | met | The test builds its own `node:sqlite` database that has not been migrated and runs `prepareDatabase` with no option. It then checks that `DEFAULT_SET.phrases[0].native` and 「練習する」 are shown and that 「最初の1枚から。」 is not. `src/storage/testDatabase.ts` is unchanged. It passed. |

## Files touched

- Changed: `e2e/attempts.yaml`, `e2e/chunk.yaml`, `e2e/edit.yaml`, `e2e/hint.yaml`, `e2e/listen.yaml`, `e2e/look.yaml`, `e2e/paste.yaml`, `e2e/practice.yaml`, `e2e/register.yaml`, `src/App.test.tsx`, `src/storage/database.test.ts`, `src/storage/openDatabase.ts`, `src/storage/phraseSets.ts`
- Added: `e2e/default-set.yaml`, `src/storage/e2eOptions.ts`, `src/storage/e2eOptions.test.ts`, `src/storage/openDatabase.test.ts`
- Changes not in the spec: no (outside the spec's scope there are only the evidence files in `.koba/evidence/033/`; `result.json` had an uncommitted refresh of the timestamps and the head after the last verification run)
- Changes to tests or verification settings: no (`.koba/verify.sh`, `.koba/config.json`, the lint and tsconfig settings, and `package.json` are unchanged against origin/main; no existing test was removed or loosened)

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests:
  - AC-1: "That number is more than 0" is never asserted directly. The expected value `BOTH_SETS` is computed from `DEFAULT_SET` and `CHUNK_SET`, so if both sets were empty the test would still pass.
  - AC-2(b): The last line, `expect(await rows(skippedV1)).not.toHaveLength(1)`, is a loose check. The key comparison before it carries the real weight. The seed has 2 phrases, while the criterion says 1.
  - AC-9: `spy.mockRestore()` runs only if every assertion passes (it is not in a `finally`). A failure would leave the spy in place for later tests, which is only a risk to test isolation.
- Points that could not be checked from the evidence: that Maestro's `arguments` reach `Settings.get` on iOS is confirmed only by the E2E run, as the spec says.
- Conditional instructions in the spec: none. The spec has no "if X cannot be done, do Y" instruction, and `.koba/log/` is empty, which is consistent with that.
- Conflicts with the project's testing rules: the spec changes nine E2E flows and adds one, against the CLAUDE.md rule "A spec does not ask for an E2E flow or a screenshot". The spec names this exception under "Decisions for a human": the owner approves it by merging. The screen content is also covered by a unit test (AC-9). `e2e/default-set.yaml` does not depend on timing. No added unit test breaks the `render`/`fireEvent` rules.

## Things for a human to check

- human_check: before the merge the assistant runs `npm run e2e:ios` on the simulator outside the agent's sandbox and saves its output with tee as `.koba/evidence/033/e2e-ios.txt` on the branch; the owner reads that file and finds every flow in `e2e/` passed, including `default-set.yaml`.
- **The human_check E2E run predates the last code change.** `.koba/evidence/033/e2e-ios.txt` (11/11 flows passed, including `default-set`) was committed in b117a7c. `src/storage/phraseSets.ts` changed after that, in 1864aef: the skip was changed from unconditional to `created && skipDefaultSet`. In the flows the result should not differ, because every launch that passes the argument also clears state, so the database is always new. Still, the file does not record a commit, and it was not produced from HEAD. The owner should decide whether to accept it as it is or to rerun `npm run e2e:ios` on HEAD.
- `src/storage/**` changed, so `human_review: true` applies.

## Follow-ups

- `src/storage/database.test.ts`, "a new database can skip the default set" (AC-1): assert directly that `rows(plain).length` is greater than 0, instead of relying on `BOTH_SETS` from the set data.
- `src/storage/database.test.ts`, "skipping does not touch an existing database" (AC-2): replace `not.toHaveLength(1)` with an exact count (or remove it), and seed one phrase as the criterion says.
- `src/App.test.tsx`, "a new install shows the default set" (AC-9): move `spy.mockRestore()` into a `finally` (or an `afterEach`) so a failure does not leak the `openDatabase` spy into later tests.
- `.koba/evidence/033/e2e-ios.txt`: have the E2E evidence record the commit it ran against, so a reader can tell whether it matches the merged code.
