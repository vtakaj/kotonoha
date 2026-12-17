# Evidence: spec 043 test follow-ups, part 1

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: required (`src/storage/database.test.ts`, `src/storage/openDatabase.test.ts`, `src/storage/testDatabase.ts` match the rule `src/storage/**`; all three are test code, `testDatabase.ts` is a test helper)
- koba version: v0.11.0
- Date and time: 2026-12-17T12:38:40Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | If an icon image differs, the failure names it | "the icon images are the prepared ones" in `src/appConfig.test.ts` | met | It builds `[{ name, equal }]` for the 4 images and compares it with `toEqual` against the same list with every `equal: true`. A failure diff shows the image's name. The test passes when re-run. |
| AC-2 | `wrapDatabase` is shared and `createTestDatabase` keeps its signature | The diff of `src/storage/testDatabase.ts`, plus the spec's greps | met | `export function wrapDatabase(raw: DatabaseSync): Database` is new. `createTestDatabase(): Promise<Database>` uses it and still calls `migrate`. The import grep prints line 11. The `prepare(sql)` grep prints nothing. The tests pass. |
| AC-3 | A second `migrate` at the current version changes nothing | New test "a database at the current version is not changed" | met | It takes a snapshot of `sqlite_master` (name and sql) and every row of every table. It then checks that `migrate` gives `{ created: false }` and that the snapshot afterwards `toEqual` the one before. It passes. |
| AC-4 | The chunk-set rows are found by querying `setId = 'chunks-1'` | Diff and the count grep | met | It now uses `SELECT id FROM phrases WHERE setId = 'chunks-1'` and checks there are 40 rows. `chunkPhrases(` appears 4 times on HEAD and 5 on origin/main. |
| AC-5 | The version 1 database is checked in full | "an existing database keeps its phrases and gets the chunk set" | met | The first two rows are compared in full: every column, with `setId` and `chunkId` null. The other rows are checked for `setId === 'chunks-1' && chunkId !== null`. There are 42 rows. |
| AC-6 | On Android, `prepareDatabase` gets the very object `openDatabase()` returned | `src/storage/openDatabase.test.ts` and `openDatabase.ts` | met | It uses `expect(firstArg).toBe(androidDb)`. The mock returns a new `{ fake: true }` on each call, so this checks identity. The `expect.anything()` grep prints nothing. |
| AC-7 | The test is renamed and checks that `speak` does not throw | `src/speech.test.ts` | met | The name is now "no voice key when no English voice is installed". The test adds `expect(() => speak(...)).not.toThrow()`. `speak` returns `void` and runs synchronously, so the check means something. |
| AC-8 | A pattern's phrases follow the order of its entries | "the patterns of a practice" | met | The two entries of chunk 0 are swapped, and a precondition assert checks the swap. The test then expects `[idOf(0,1), idOf(0,0)]`. The implementation keeps entry order (`mine.map`), and this test would catch a re-sort into CHUNK_SET order. |
| AC-9 | Every step after もう一度, plus `time-left` opacity after the second press | "もう一度 starts the showing again" | met | It checks 1999 then 2000, 2239 then 2240, 2479 then 2480, and 2719 then 2720, then everything shown. After the second press of REPLAY it checks `opacity` is 1. Timing uses fake timers, which the project's rules allow. |
| AC-10 | `expectIcon` reads stroke colours from the icon that `within(button)` found | Diff of `src/Practice.test.tsx` | met | It walks the subtree of the `icon` instance and collects `stroke`. The import and every use of `propsUnder` are gone; the grep prints nothing. |
| AC-11 | One wait for 「聞く」 in `practice.yaml`, and comments say 2 seconds | Diff and greps | met | The wait count is `e2e/practice.yaml:1`. The 5-second/5 seconds grep prints nothing. Both comments now speak of the 2-second default delay. |
| AC-12 | Two spec-writing rules in `CLAUDE.md` | Greps | met | `CLAUDE.md` lines 22 and 23 match. Their wording is listed for the owner under "Things for a human to check". |
| AC-13 | No test removed, only the allowed rename and the one new test, only files in scope | Every command in "How to verify" | met | All 10 changed files are in scope. The `test` grep prints only `src/speech.test.ts` and the `it` grep only `src/storage/database.test.ts`. `it(` count is 14 vs 13; `test(` count is 13 vs 13. Reading the diff confirms no test was removed. |
| AC-14 | Verification passes | `.koba/evidence/043/verify.log`, `result.json`, and the verifier's own re-run | met | The log shows lint, type check and unit tests, ending with 24 suites and 305 tests passed; E2E was skipped by design. `result.json` gives ok, exit 0 and head a9d8134, which is HEAD. The re-run of lint and typecheck is clean, and the 11 affected suites pass (142 tests). |

## Files touched

- Changed: `CLAUDE.md`, `e2e/look.yaml`, `e2e/practice.yaml`, `src/Practice.test.tsx`, `src/appConfig.test.ts`, `src/practiceSelection.test.ts`, `src/speech.test.ts`, `src/storage/database.test.ts`, `src/storage/openDatabase.test.ts`, `src/storage/testDatabase.ts`
- Changes not in the spec: no
- Changes to tests or verification settings: tests changed as the spec asks; no assertion was loosened (each replaced assertion is at least as strict as before: AC-4, AC-5, AC-6, AC-10). `.koba/verify.sh`, `.koba/config.json`, the lint settings and `package.json` are unchanged

## Screenshots

None (E2E is off the gate).

## Verifier's findings

- Weak tests:
  - AC-5 (`src/storage/database.test.ts`): the check on rows 3 to 42 is `every(...)` followed by `toBe(true)`. A failure will not say which row is wrong. The criterion still holds.
  - AC-3: `expect(before.schema.length).toBeGreaterThan(0)` is only a guard. The real check is the full snapshot comparison, which is strict.
- Points that could not be checked from the evidence: the E2E flows are not run by any gate.
- Conditional instructions in the spec: none. `work-items/043-test-follow-ups.md` gives reasons for #115 (line 18) and the second point of #143 (line 19).
- Conflicts with the project's testing rules: none. AC-9 uses fake timers; the E2E change asserts on no moment in time; the second press of REPLAY is made on a button that is still mounted.

## Things for a human to check

- The wording of the two new spec-writing rules in `CLAUDE.md` lines 22 and 23 (the spec's `human_check`, AC-12).
- The changes to `e2e/practice.yaml` and `e2e/look.yaml` are not run by any gate. Only a manual `npm run e2e:ios` would show the flows still pass.
- `result.json` marks three `src/storage/**` files for human review under the risk rule. All three are test code; `testDatabase.ts` is a test helper.

## Follow-ups

- In "an existing database keeps its phrases and gets the chunk set" (`src/storage/database.test.ts`), compare rows 3 to 42 as a list of `{ id, setId, chunkIdIsNull }` instead of `every(...)` with `toBe(true)`, so a failure names the row.
