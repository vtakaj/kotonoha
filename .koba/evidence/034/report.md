# Evidence: spec 034 the first chunk set

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: required (`src/storage/chunkSets.ts`, `src/storage/database.test.ts`, `src/storage/database.ts`, `src/storage/phraseSets.ts` match the rule `src/storage/**`: the storage gateway and the schema change to version 3)
- koba version: v0.11.0
- Date and time: 2026-12-16T08:47:17.790Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The set is the 20 patterns of the spec | `chunkSet.test.ts` "the chunk set is the 20 patterns of spec 034" compares `CHUNK_SET.chunks` with its own literal `EXPECTED` using `toEqual`, and checks the exact key sets | met | The verifier parsed the spec's list with a script: all 20 ids, patterns, glosses and 40 sentences are in `src/phraseSets/chunkSet.ts`, in the spec's order. The glosses use U+301C and contain no U+FF5E. Re-run passed; `verify.log` shows 269/269 passed |
| AC-2 | Every chunk is well formed | "every chunk of the set is well formed" covers unique ids, `~`, 〜 (U+301C, confirmed by bytes), exactly 2 phrases, a Japanese character or Latin letter, no tab/CR/LF, no spaces at either end, unique targets, and no overlap with `DEFAULT_SET` | met | Re-run passed |
| AC-3 | The first ten come from spec 015 | "the first ten chunks come from spec 015" compares pattern, gloss and `examples.slice(0, 2)` against `src/chunks.ts`, and checks there are 10 chunks there | met | Re-run passed |
| AC-4 | Every phrase follows its pattern | "every phrase follows its pattern" asserts that `patternWords` does not return `undefined` for each of the 40 phrases; the chunk id and target are in the compared tuple | met | Re-run passed |
| AC-5 | `patternWords` | `src/patternWords.test.ts` has the three named tests with every case listed in AC-5 and its exact expected value (5 positive, 5 `undefined`, 2 leftmost) | met | Re-run passed |
| AC-6 | A new database gets both sets | "a new database gets the chunk set and the default set": version 3; 70 rows; the first 30 of `list()` equal `DEFAULT_SET.phrases` with `chunkId` NULL and `setId` `default`; the next 40 in spec order with the right `chunkId` and `setId` `chunks-1`; first and last targets named | met | Re-run passed |
| AC-7 | An existing database keeps its phrases and gets the chunk set | "an existing database keeps its phrases and gets the chunk set": V2 schema with 2 phrases kept exactly with `chunkId` null, the attempt kept, 40 rows of `chunks-1`, only 1 `default` row; version 1 with phrases gives 42 rows; version 1 empty gives 40. The old test "an existing database keeps its phrases and gets no set" is removed | met | Re-run passed |
| AC-8 | Added once | "the chunk set is added once": `migrate` returns `{created:true}` on an empty database and `{created:false}` on versions 1, 2 and 3; two prepares leave 70 rows; removing the chunk phrases and preparing again leaves 30 | met | Re-run passed |
| AC-9 | All or none | "adding the chunk set is all or none": the third `INSERT INTO phrases` throws; the call rejects, exactly 3 inserts happened, `rows(raw)` is `[]` | met | Re-run passed |
| AC-10 | Phrases of the set by pattern | "the phrases of the chunk set by pattern": 40 entries in spec order with the right `chunkId`; `phrase` has the same keys as `list()`; after a removal 39 and the removed one absent; a corrected phrase comes back with the new sentences and `chunkId` `about-to`; the `unknown` row excluded | met | Re-run passed |
| AC-11 | Set phrases are ordinary phrases | "the phrases of the set are ordinary phrases" changes only 30→70 (twice) and 29→69 | met | Diff read; `verify.log` shows it passed |
| AC-12 | Allowed test changes only | The `it(` and `describe(` greps list only `src/patternWords.test.ts`, `src/phraseSets/chunkSet.test.ts` and `src/storage/database.test.ts`; the `test(` grep lists nothing; the MDR filter prints only `src/storage/database.test.ts`. In the diff: (a) default rows named by the ids of the first 30 `list()` entries, version and counts updated; (b) only 30→70; (c) only counts; (d) old test removed and replaced | met | Command output and the diff |
| AC-13 | No out-of-scope files | The listed `git diff --name-only` command prints nothing | met | Command output |
| AC-14 | koba-verify passes | `result.json` has `ok: true`, `exit_code: 0`, head `1af9782` (the current HEAD) and no uncommitted files; `verify.log` shows lint, type check and unit tests ran, 20 suites and 269 tests passed | met | Evidence files |

## Files touched

- Added: `src/patternWords.ts`, `src/patternWords.test.ts`, `src/phraseSets/chunkSet.ts`, `src/phraseSets/chunkSet.test.ts`, `src/storage/chunkSets.ts`
- Changed: `src/storage/database.ts`, `src/storage/database.test.ts`, `src/storage/phraseSets.ts`
- Changes not in the spec: no. The 8 changed files are exactly the ones the spec's scope names; `chunkSets.ts` reads the database inside `src/storage/`, in line with the gateway rule
- Changes to tests or verification settings: tests, yes, as the spec allows (AC-12); verification settings, no (`.koba/`, lint config, `tsconfig`, jest config and `package.json` unchanged against `origin/main`; no test skipped or marked `only`)

## Screenshots

None. E2E is off the gate, and the spec asks for no screenshot.

## Verifier's findings

- Weak tests:
  - AC-8 ("the chunk set is added once"): the phrases to remove are found with `chunkPhrases`, the function under test in AC-10, rather than by `setId`. The final count of 30 still guards the result, so the impact is low.
  - AC-7 (version 1 database with phrases): only the ids of the kept rows and the `setId` of the added rows are checked. Their `chunkId` and the other fields of `p1`/`p2` are not compared. This is weaker than the version 2 part of the same test.
- Points that could not be checked from the evidence: none.
- Conditional instructions in the spec: none. Rule 7 describes accepted behaviour, not a fallback.
- Conflicts with the project's testing rules: none. Everything is checked in unit tests; no E2E or screenshot is asked for.

## Things for a human to check

- The spec's `human_check`: the owner reads the 20 patterns with their glosses and the 40 pairs in `src/phraseSets/chunkSet.ts` and finds them natural and free of company or project names, especially chunks 11 to 20, taken from the owner's chunk notebook.
- This cannot be undone once released: existing databases, the owner's phone included, go to schema version 3 and receive the 40 chunk-set phrases on update.

## Follow-ups

- `src/storage/database.test.ts` "the chunk set is added once": find the chunk-set rows by `setId = 'chunks-1'` instead of through `chunkPhrases`, so AC-8 does not depend on the function tested in AC-10.
- `src/storage/database.test.ts` "an existing database keeps its phrases and gets the chunk set": for the version 1 database with phrases, compare `p1`/`p2` in full (with `chunkId` null), and check the 40 added rows have a non-null `chunkId`, as the version 2 part already does.
