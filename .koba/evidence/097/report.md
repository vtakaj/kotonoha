# Evidence: spec 097 version 10 tests start from a real version 9 database; register.yaml checks 練習する by an id

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required (`src/storage/database.test.ts`, `src/storage/testDatabase.ts`: they match the rule `src/storage/**` in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-21T15:00:50.240Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The helper exists and builds a version 9 database | All four `git grep` checks on `src/storage/testDatabase.ts`; read the helper | met | `export async function versionNineDatabase` prints once (l.25). `user_version = 10` prints once (l.30, the held-back step). `await migrate(heldBack)` is at l.34, inside the helper (l.45 is `createTestDatabase`). `throw new Error` is at l.36, inside the helper. `SCHEMA_V10` in `database.ts` is one string, `PRAGMA user_version = 10;`, so the wrapper holds back exactly that step. The helper then calls `addChunkSet`, `addMoreSets(MORE_SETS)` and `addPhraseSet(DEFAULT_SET)`, which matches what `prepareDatabase` does for a new database below version 10. |
| AC-2 | The version 10 tests no longer delete rows to make version 9 | `git grep` for the DELETE; `git grep -c versionNineDatabase` | met | The DELETE line prints nothing. Counts are `database.test.ts:2` (import and use) and `App.test.tsx:2`. `upgradedFromNine` calls `versionNineDatabase()`. |
| AC-3 | The database test passes on the real version 9 build | Re-ran the test with `-t` | met | It passes, and `verify.log` shows 623/623 passed. |
| AC-4 | The screen test passes on the real version 9 build | Same re-run; read the diff of `upgradedFromNine` | met | It passes. The helper checks version 9 and 0 phrases, runs `prepareDatabase`, then checks 10 phrases. It mocks `openDatabase` once and returns `{ db, spy }`, as change 3 says. |
| AC-5 | Both tests fail when the version 10 step does not run for an existing database | `ac5-jest.txt` | met | Exactly 2 failed. The first at `expect(after).toHaveLength(before.length + 10)` (expected 176, received 166 = `before.length`). The second at `expect(await setCount(db, 'feeling-unwell')).toBe(10)` in `upgradedFromNine` (expected 10, received 0). The working tree is clean, so the change was reverted. |
| AC-6 | The database test fails when the version 10 step of `migrate` is skipped | `ac6-jest.txt` | met | 1 failed, 1 passed. The database test fails at `expect(await version(db)).toBe(10)` (expected 10, received 9). The screen test passes, which the spec allows. Reverted (clean tree). |
| AC-7 | The button has the id; the flow asserts it absent, then present | `git grep` checks; re-ran the two new tests | met | `testID="practise-button"` appears once in `App.tsx`. `id: 'practise-button'` appears twice in `register.yaml`: l.11 under `- assertNotVisible:` and l.37 under `- assertVisible:`. The `[0-9]+問` and `tapOn: 'フレーズを足す'` greps print nothing. Both tests pass: the first checks that the element with the id is the one `getByRole('button', { name: '10問 練習する' })` returns; the second checks the empty home and that `queryByTestId` is null. |
| AC-8 | Only that flow changes | `git diff --name-only` on `e2e`; the diff of `App.tsx` | met | Only `e2e/register.yaml` changed under `e2e`. In `App.tsx` one line was removed and one added, differing only by `testID="practise-button"`. |
| AC-9 | Existing tests change only as listed | `git diff origin/main...HEAD` on the test files | met | Hunks only in the import line of `database.test.ts`, the first lines of "version 9 to 10 adds…", the helper `upgradedFromNine`, and the new describe at the end of `App.test.tsx`. No `it(` or `test(` line was removed or renamed. |
| AC-10 | Nothing else changes | `git diff --name-only origin/main...HEAD`; `git status` | met | The five code files are the only changes. The spec and work item came in with the merge of #419. Only `.koba/evidence/097/` is untracked. |
| AC-11 | The checks pass, with two more tests than on origin/main | `verify.log`, `result.json`; re-ran lint, typecheck and the full suite | met | lint=0, tc=0, 623/623 passed, `result.json` has `ok: true` at HEAD 91c85fe. The diff adds exactly two `test(` and removes none, so the base is 621 (worked out from the diff in this round; the first round ran origin/main and counted 621). |

## Files touched

- `e2e/register.yaml`, `src/App.test.tsx`, `src/App.tsx`, `src/storage/database.test.ts`, `src/storage/testDatabase.ts` (changed)
- Changes not in the spec: no. The flow steps added to `register.yaml` match change 4, and the elements they target exist in the app (`set-add-phrase` in `src/SetContents.tsx:106`, `${s.name}を開く` in `src/PhraseSets.tsx:131`, はじめて／言えず in `src/App.tsx:977`).
- Changes to tests or verification settings: tests, yes, as the spec lists (the DELETE setup replaced by `versionNineDatabase`, two new tests). Verification settings, no: `.koba/verify.sh`, `.koba/config.json`, lint settings and `package.json` are unchanged. No assertion was removed.

## Screenshots

None. E2E is off the gate, and verify.log shows the E2E step as SKIPPED.

## Verifier's findings

- Weak tests: none that block. The wrapper skips any SQL that contains `user_version = 10`, which the spec accepts on purpose (Decisions).
- The first cross-check rejected on AC-1: `git grep -n "user_version = 10"` printed 2 lines, because the comment above `versionNineDatabase` contained the same text. The comment was reworded (commit 91c85fe), and the second cross-check passed.
- Conditional instructions in the spec: AC-5 and AC-6 ("change, run, record, revert") — the outputs are in `.koba/evidence/097/`, and the working tree is clean at HEAD, so both changes were reverted. The alternatives under Decisions (keep the regex; move the flow part out) were not taken; the main option was.
- Conflict with the project's testing rules: `CLAUDE.md` says a spec does not ask for an E2E flow. This spec rewrites `e2e/register.yaml`, but its criteria check the flow only by its text (`git grep`), and the gate does not run it. The spec names this departure itself under Decisions. Whether the flow passes rests only on the `human_check`.

## Things for a human to check

- The spec's `human_check`: run `npm run e2e:ios` against the Release build and see the flow `register` pass. No E2E run is in the evidence.
- Accept the departure from the "no E2E in a spec" rule in `CLAUDE.md`, as described in the spec's Decisions.
- The other nine flows still stop at home (#418); this spec leaves them for spec 098.

## Follow-ups

- None
