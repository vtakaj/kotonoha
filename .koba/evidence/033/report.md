# Evidence: spec 033 The E2E flows with the default set

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required (the change touches `src/storage/**`: `src/storage/database.test.ts`, `src/storage/e2eOptions.test.ts`, `src/storage/e2eOptions.ts`, `src/storage/openDatabase.test.ts`, `src/storage/openDatabase.ts`, `src/storage/phraseSets.ts`)
- koba version: v0.11.0
- Date and time: 2026-12-16T08:45:42Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | A new database can skip the default set | `src/storage/database.test.ts`, "a new database can skip the default set": compares `version(skipped)` with `version(plain)` on two empty databases, expects `rows(skipped)` to equal `[]`, and expects `DEFAULT_SET.phrases.length` rows with no option and with `{ skipDefaultSet: false }` | met | verify.log (20 suites, 263 tests passed); verifier's re-run passed |
| AC-2 | Skipping does not touch an existing database | "skipping does not touch an existing database": prepares once with no option, then with `{ skipDefaultSet: true }`, expects `DEFAULT_SET.phrases.length` rows | met | verify.log; verifier's re-run passed |
| AC-3 | The launch argument is read on iOS only | `src/storage/e2eOptions.test.ts`, "the launch argument is read on iOS only": all 5 true values and all 7 false values on iOS; on android a `get` returning `true` gives `false` and is not called; the key `kotonohaE2eNoDefaultSet` is the one read | met | verify.log; verifier's re-run passed |
| AC-4 | The launch argument reaches `prepareDatabase` | `src/storage/openDatabase.test.ts`, "the launch argument reaches prepareDatabase": iOS with `Settings.get` true gives `{ skipDefaultSet: true }`; android gives `{ skipDefaultSet: false }` and `Settings.get` is not called | met | verify.log; verifier's re-run passed |
| AC-5 | The nine flows ask for no default set | grep counts: each of the nine files has 1 `clearState: true` and 1 `kotonohaE2eNoDefaultSet: true`; the diff only adds `arguments:` and `kotonohaE2eNoDefaultSet: true` after `clearState: true`, no deleted lines | met | Command output and `git diff origin/main...HEAD` |
| AC-6 | `e2e/default-set.yaml` checks the set | grep on `e2e/default-set.yaml`: clearState 1, arguments 0, the three assertions 1 each; appId `com.vtakaj.kotonoha` | met | Command output |
| AC-7 | Out-of-scope files are untouched and no test is removed | Screen files, package, app.json and `.koba/e2e-ios.sh` have no diff; no deleted `it`/`test`/`describe` line in `src`; the only new test files are `e2eOptions.test.ts` and `openDatabase.test.ts` | met | Command output |
| AC-8 | Lint, type check and unit tests pass | verify.log: lint, type check, unit tests passed (20 suites, 263 tests); E2E skipped per the gate rule; result.json `ok: true`, `exit_code: 0`, HEAD d7b896e | met | `.koba/evidence/033/verify.log`, `.koba/evidence/033/result.json` |
| AC-9 | A new install shows the default set | `src/App.test.tsx`, "a new install shows the default set": builds its own unmigrated `node:sqlite` database, runs `prepareDatabase(db)` with no option, renders `<App />`, expects `DEFAULT_SET.phrases[0].native` and 「練習する」, and that 「最初の1枚から。」 is absent; `src/storage/testDatabase.ts` unchanged | met | verify.log; verifier's re-run passed |

## Files touched

- Changed: `e2e/attempts.yaml`, `e2e/chunk.yaml`, `e2e/edit.yaml`, `e2e/hint.yaml`, `e2e/listen.yaml`, `e2e/look.yaml`, `e2e/paste.yaml`, `e2e/practice.yaml`, `e2e/register.yaml`, `src/App.test.tsx`, `src/storage/database.test.ts`, `src/storage/openDatabase.ts`, `src/storage/phraseSets.ts`
- Added: `e2e/default-set.yaml`, `src/storage/e2eOptions.ts`, `src/storage/e2eOptions.test.ts`, `src/storage/openDatabase.test.ts`
- Changes not in the spec: no (the 17 files are exactly the files in the spec's Scope)
- Changes to tests or verification settings: no (`.koba/`, `package.json`, lint, jest and tsconfig settings, and `.github` have no diff; no existing test was removed or changed)

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests:
  - `src/App.test.tsx`, "a new install shows the default set": `spy.mockRestore()` is not in a `finally`. If the test fails, the spy stays in place. `mockImplementationOnce` limits the effect, so this is minor.
  - `src/storage/openDatabase.test.ts`: the android case matches the first argument with `expect.anything()` instead of the db that was returned. Minor.
- Points that could not be checked from the evidence: whether Maestro's `arguments` actually reach `Settings.get` on iOS (unconfirmed; only the E2E run shows it).
- Conditional instructions in the spec: none. No record is required.
- Conflicts with the project's testing rules: `CLAUDE.md` says a spec does not ask for an E2E flow; this spec changes nine flows and adds one, stated as an exception under "Decisions for a human" (to repair issue #130). No criterion needs an E2E run or a screenshot to pass. The new flow does not assert on timing.

## Things for a human to check

- **human_check, before the merge:** run `npm run e2e:ios` on the simulator outside the agent's sandbox and save its output with tee as `.koba/evidence/033/e2e-ios.txt` on the branch; the owner reads that file and finds every flow in `e2e/` passed, including `default-set.yaml`. The file does not exist yet.
- Unconfirmed: whether Maestro's `arguments` reach `Settings.get` on iOS. Only the run above shows it.
- result.json sets `human_review: true` because the change touches `src/storage/**` (6 files).

## Follow-ups

- In `src/App.test.tsx`, "a new install shows the default set", put `spy.mockRestore()` in a `try/finally` so that a failure does not leave the `openDatabase` spy behind.
- In `src/storage/openDatabase.test.ts`, "the launch argument reaches prepareDatabase", the android case should check the first argument against the db that `openDatabase()` returned, not `expect.anything()`.
