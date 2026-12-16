# Evidence: spec 032 a default phrase collection

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required (risk in result.json: `src/storage/database.test.ts`, `src/storage/database.ts`, `src/storage/openDatabase.ts`, `src/storage/phraseSets.ts` fall under the rule `src/storage/**`)
- koba version: v0.11.0
- Date and time: 2026-12-16T08:03:23Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | `DEFAULT_SET.id` is `default` and `phrases` equals the 30 pairs of rule 1 in order | `src/phraseSets/defaultSet.test.ts` "the default set is the 30 pairs of spec 032" checks `id` with `toBe('default')` and checks `phrases` with `toEqual` against a literal `EXPECTED` array written in the test. The verifier compared that array with rule 1 and it matches the spec in text and order. | met | `verify.log`: 18 suites and 257 tests passed. The verifier re-ran it and also ran `jest --json`: the test reports "passed". |
| AC-2 | Every pair is well formed | "every pair of the default set is well formed" checks for a Japanese character (kana/CJK regex) and a Latin letter. It rejects tab, CR and LF, checks `s === s.trim()` and `^ \| $`, checks that natives and targets are unique (Set size 30), and checks that no target equals a target in `chunks[].examples`. | met | Passed in `verify.log` and in the verifier's re-run. |
| AC-3 | Exactly pairs 26 to 30 open with a pattern | "five pairs of the default set open with a pattern" collects the indexes where `chunkFor` returns something and compares them with `toEqual([26,27,28,29,30])`. That also proves `undefined` for the other 25. | met | Passed. |
| AC-4 | A new database gets the 30 phrases | "a new database gets the default set" checks: version 2, 30 rows, every row has `setId` 'default', ja and en, one shared `createdAt`, 30 distinct ids. It compares `list()` with `toEqual` against `DEFAULT_SET.phrases`, and checks the first and last native sentences as literals. Comparing with `DEFAULT_SET` is acceptable because AC-1 ties it to a literal. | met | Passed. |
| AC-5 | A version 1 database keeps its phrases and gets no set | "an existing database keeps its phrases and gets no set" writes the v1 schema out in the test and inserts 2 phrases and 1 attempt. After `prepareDatabase` it compares all rows exactly (`setId: null`, nothing else) and the attempt list exactly. Then it repeats with an empty v1 database and expects `[]`. | met | Passed. |
| AC-6 | The set is added once | "the set is added once" checks `migrate`: `{created:true}` on an empty database, `{created:false}` on v1 and v2. Two `prepareDatabase` calls give 30 rows. Removing all 30 and calling `prepareDatabase` again gives 0. | met | Passed. |
| AC-7 | `addPhraseSet` is all or none | "adding a set is all or none" wraps `runAsync` so the 3rd `INSERT INTO phrases` throws. The test checks the rejection, `inserts === 3`, and that the underlying database has `[]` rows. The implementation uses BEGIN/COMMIT/ROLLBACK and calls `runAsync` once per row. | met | Passed. |
| AC-8 | The phrases of the set are ordinary | "the phrases of the set are ordinary phrases" checks: keys exactly the six fields (no `setId`), no attempts at first, recording an attempt works, an update changes only `native`/`target` (the other 29 are unchanged), `exportText` gives 30 non-empty lines, and a remove leaves 29. | met | Passed. |
| AC-9 | `openDatabase.ts` calls `prepareDatabase`; `testDatabase.ts` calls `migrate` | The verifier ran the four greps. `openDatabase.ts`: prepareDatabase=2, `migrate(`=0. `testDatabase.ts`: `migrate(`=1, prepareDatabase=0. | met | Command output. |
| AC-10 | No screen file or dependency change; no test removed or renamed | The diff of the screen files, package files and `app.json` against `origin/main` (= HEAD~1) is empty. The `-G it/test/describe` diffs list only `src/phraseSets/defaultSet.test.ts` and `src/storage/database.test.ts`, and both are new files (status A). | met | Command output. |
| AC-11 | The checks pass | `verify.log` records lint, typecheck and unit tests passing (257 out of 257). E2E was skipped, as the gate allows. The verifier re-ran `npm run verify` and got the same result. | met | `verify.log`, the verifier's re-run, `result.json` `ok: true`. |
| AC-12 | The E2E flows left broken are recorded | `.koba/log/2026-12-16-01.md` (spec 032, factory v0.11.0) names all nine flows. They match the Out of scope list exactly. | met | The log file. |

## Files touched

- Added: `src/phraseSets/defaultSet.ts`, `src/phraseSets/defaultSet.test.ts`, `src/storage/phraseSets.ts`, `src/storage/database.test.ts`
- Changed: `src/storage/database.ts`, `src/storage/openDatabase.ts`
- Changes not in the spec: no. The six changed files are exactly the ones the spec puts in scope.
- Changes to tests or verification settings: no. `.koba/`, `package.json`, `.oxlintrc.json` and `tsconfig.json` have no diff against `origin/main`. `testDatabase.ts` is unchanged and still calls only `migrate`.

## Screenshots

None. E2E is off the gate, and no criterion asks for a screenshot.

## Verifier's findings

- Weak tests: none that block the merge. `verify.log` shows only the totals, not test names. The verifier confirmed each of the 8 new tests by name with a `jest --json` re-run. None of them is skipped or runs only under a condition.
- Points that could not be checked from the evidence: none.
- Conditional instructions in the spec: Out of scope asks for a koba record naming the nine E2E flows that are left broken. The instruction has no condition, and it was done: `.koba/log/2026-12-16-01.md`. The record also says plainly that the flows were not run. No other conditional instructions.
- Conflicts with the project's testing rules: none. No criterion asks for an E2E flow or a screenshot, which matches the 2026-12-13 rule. The unit tests use in-memory `node:sqlite`, the same way the existing `testDatabase.ts` does. They have no timing dependence and use no `fireEvent`.

## Things for a human to check

- `human_check` from the spec:
  - Read the 30 pairs in `src/phraseSets/defaultSet.ts` and judge whether the Japanese and the English read naturally and are original (not copied from a book or a site).
  - Delete the app on the simulator, install this build, and confirm that the top screen lists the 30 phrases with 「聞き取れませんでした。もう一度言ってもらえますか」 on top.
- The irreversible part: the schema goes to version 2 (`ALTER TABLE phrases ADD COLUMN setId TEXT`), and every new install gets the 30 phrases.
- `result.json` flags `human_review: true` because four changed files fall under `src/storage/**`.
- The nine Maestro flows are knowingly broken until a later spec fixes them.

## Follow-ups

- In the AC-6 test ("the set is added once", `src/storage/database.test.ts`), a version-2 database is checked only for `{created:false}`. Rule 2 also says such a database is not changed, and nothing asserts that its schema and rows stay the same after a second `migrate`.
- `src/storage/database.test.ts` defines its own `wrap()` helper, which copies the adapter in `src/storage/testDatabase.ts`. The two could drift apart. Consider exporting one shared wrapper.
