# Evidence: spec 033 The E2E flows with the default set

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: reject
- Human approval: required (the change touches `src/storage/**`: `src/storage/database.test.ts`, `src/storage/e2eOptions.test.ts`, `src/storage/e2eOptions.ts`, `src/storage/openDatabase.test.ts`, `src/storage/openDatabase.ts`, `src/storage/phraseSets.ts`)
- koba version: v0.11.0
- Date and time: 2026-12-16T09:25:00Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | A new database can skip the default set | `src/storage/database.test.ts`, "a new database can skip the default set". The skip half matches the criterion: same `user_version`, `rows(skipped)` equals `[]`. The other half does not. The criterion says `prepareDatabase(db)` and `{ skipDefaultSet: false }` each leave `DEFAULT_SET.phrases.length` phrases. The test expects `BOTH_SETS` (default set plus the 40 chunk-set phrases from spec 034, which arrived through the merge b6133a9), and the code really does produce that | not met | Test diff; re-run passed. The figure in the spec is out of date, and the test checks a different number from the one the criterion states |
| AC-2 | Skipping does not touch an existing database | "skipping does not touch an existing database" expects `BOTH_SETS` rows. The criterion says `DEFAULT_SET.phrases.length`. The intent (nothing is removed) holds. The test only covers a database that is already at v3, and that hides the rule 1 problem described under "Files touched" | not met | Test diff; re-run passed |
| AC-3 | The launch argument is read on iOS only | `src/storage/e2eOptions.test.ts` covers all 5 true values and all 7 false values on iOS. On android, a `get` that returns true gives false and is never called. It also checks the key name | met | Test diff; verify.log (22 suites, 274 tests); verifier's re-run passed |
| AC-4 | The launch argument reaches `prepareDatabase` | `src/storage/openDatabase.test.ts`: on iOS, `prepareDatabase` gets `(db, { skipDefaultSet: true })`; on android it gets `{ skipDefaultSet: false }` and `Settings.get` is not called. The mocks are the ones the spec names | met | Test diff; re-run passed |
| AC-5 | The nine flows ask for the argument, and only that changed | In all nine flows, the count of `clearState: true` (1) equals the count of `'-kotonohaE2eNoDefaultSet': true` (1). The diffs delete no lines. The only added lines are `arguments:` (4 spaces) and the key (6 spaces), placed right after `clearState: true` | met | grep counts and `git diff origin/main...HEAD -- e2e` |
| AC-6 | The new flow is as rule 5 says | `e2e/default-set.yaml`: clearState 1, arguments 0, and each of the three assertions 1. appId is `com.vtakaj.kotonoha` | met | grep output |
| AC-7 | No screen file changes, no dependency added, no test removed | The protected files have no diff. No deleted `it`/`test`/`describe` line anywhere in `src` | met | Command output (empty) |
| AC-8 | The checks pass | verify.log shows lint, type check and unit tests passed (22 suites, 274 tests), with E2E skipped as the gate rule says. `result.json` has head 3efe9ca, `ok: true`, `exit_code: 0`. The verifier's own re-run of lint, typecheck and jest also passed (274/274) | met | `.koba/evidence/033/verify.log`, `.koba/evidence/033/result.json` |
| AC-9 | A new install shows the default set | `src/App.test.tsx`, "a new install shows the default set", builds its own unmigrated `node:sqlite` database and calls `prepareDatabase(db)` with no option. It checks `DEFAULT_SET.phrases[0].native` and 「練習する」 are shown and 「最初の1枚から。」 is not. `testDatabase.ts` is unchanged | met | Test diff; re-run passed |

## Files touched

- Changed: `e2e/attempts.yaml`, `e2e/chunk.yaml`, `e2e/edit.yaml`, `e2e/hint.yaml`, `e2e/listen.yaml`, `e2e/look.yaml`, `e2e/paste.yaml`, `e2e/practice.yaml`, `e2e/register.yaml`, `src/App.test.tsx`, `src/storage/database.test.ts`, `src/storage/openDatabase.ts`, `src/storage/phraseSets.ts`
- Added: `e2e/default-set.yaml`, `src/storage/e2eOptions.ts`, `src/storage/e2eOptions.test.ts`, `src/storage/openDatabase.test.ts`
- Changes not in the spec: yes
  - **The option also skips the chunk set.** This came in with the merge b6133a9, whose commit message is "the E2E option also skips the chunk set". In `src/storage/phraseSets.ts`, `if (options?.skipDefaultSet === true) return;` returns before `addChunkSet`. Rule 1 only says "gets no phrase of the default set". The spec, the work item and the decisions do not mention the chunk set, and nobody amended the spec, even though it was reopened in 3efe9ca.
  - **This breaks rule 1 for existing databases.** Rule 1 says "A database that already existed is never changed by the option". But a database at v1/v2 opened with the option is migrated to v3 without the 40 chunk-set phrases, and it never gets them later, because `before` is then 3. Spec 034's irreversible decision says every database brought to v3 gets the chunk set. In practice only the iOS launch argument can trigger this, so the user impact is small. It is still a deviation from the spec and no test covers it.
  - The choice itself looks necessary: `look.yaml`, `paste.yaml` and `register.yaml` assert 「最初の1枚から。」, which needs a fully empty list. So the spec should be amended to match, not the code reverted. An owner decides that.
  - `.koba/evidence/033/run.md` is stale: it describes head d7b896e, 263 tests, and the key without the leading `-`.
- Changes to tests or verification settings: no (`.koba/verify.sh`, `.koba/config.json`, the lint, jest and tsconfig settings, `package.json` and `.github` have no diff; no existing test was changed or removed)

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests:
  - AC-1 and AC-2: their expected count (`BOTH_SETS`) is not the figure the criterion states. AC-2 also never exercises a v1/v2 database with `skipDefaultSet: true`, which is exactly where rule 1 is broken.
  - AC-4, `src/storage/openDatabase.test.ts`: the android case matches the first argument with `expect.anything()` instead of the database that was returned.
  - AC-9, `src/App.test.tsx`: `spy.mockRestore()` is not in a `finally`. `mockImplementationOnce` limits the damage.
- Points that could not be checked from the evidence: that `.koba/evidence/033/e2e-ios.txt` came from a real run outside the sandbox.
- Conditional instructions in the spec: none in the Rules or Scope. On the pre-merge `human_check`: `.koba/evidence/033/e2e-ios.txt` is committed (b117a7c, after the last code change c2ac15a) and shows "11/11 Flows Passed", including `default-set`. This also partly confirms that Maestro's `arguments` reach `Settings.get`: the flows that assert an empty list passed.
- Conflicts with the project's testing rules: `CLAUDE.md` says "A spec does not ask for an E2E flow or a screenshot". This spec changes nine flows and adds one. It states this as an exception under "Decisions for a human", which the owner approves by merging. No acceptance criterion needs an E2E run or a screenshot. `default-set.yaml` asserts nothing that depends on timing.

## Things for a human to check

- Read `.koba/evidence/033/e2e-ios.txt` (the human_check).
- Decide that the E2E option skips both sets, and amend rule 1, AC-1 and AC-2 to match. Write the counts against what this spec owns, for example "no phrase" for the skip case, and for the no-option case "what spec 032/034 give", meaning the count from `prepareDatabase` without the option on another empty database, instead of a fixed `DEFAULT_SET.phrases.length`. Also decide whether to keep or reword rule 1's "an existing database is never changed by the option", given that v1/v2 databases lose the chunk set under the option.
- `src/storage/**` changed, so `human_review: true` applies.
- The branch is behind `origin/main` (spec 036 is merged there). Approved spec 035 on main removes `e2e/chunk.yaml`, which this branch edits, so a conflict is possible when 035 is implemented.

## Follow-ups

- In `src/storage/openDatabase.test.ts`, "the launch argument reaches prepareDatabase", the android case should compare the first argument with the database `openDatabase()` returned, not `expect.anything()`.
- In `src/App.test.tsx`, "a new install shows the default set", put `spy.mockRestore()` in `try/finally`.
- Bring the stale evidence files `.koba/evidence/033/report.md`, `run.md` and `verdict.json` up to date with head 3efe9ca, or regenerate them (they still name head d7b896e, 263 tests and the key without the leading `-`).
