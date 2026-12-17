# Evidence: spec 045 twelve more patterns in 型で言う

- Verification: passed (koba-verify exit code 0; lint, type check, 341 unit tests; E2E skipped, off the gate)
- Verifier's verdict: pass
- Human approval: required (risk in result.json, rule `src/storage/**`: `src/storage/database.ts`, `src/storage/phraseSets.ts`, `src/storage/database.test.ts`, `src/storage/phraseSetRepository.test.ts`; schema version 6 adds rows to existing devices)
- koba version: v0.11.0
- Date and time: 2026-12-17T14:41:29Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | `CHUNK_SET.chunks` is the 20 patterns of spec 034 followed by the twelve of change 1, exactly | `src/phraseSets/chunkSet.test.ts`: only the AC-1 test is renamed, to "the chunk set is the 32 patterns of specs 034 and 045". `EXPECTED` gains 12 literal rows that match the spec table string for string, compared with `toEqual` against `CHUNK_SET.chunks`. The other three tests in the file are unchanged | met | diff; `verify.log` (341 passed); verifier's re-run passes |
| AC-2 | A new database migrates to `user_version` 6 and holds 94 phrases; 「型で言う」 shows 「32の型・64フレーズ」 | `database.test.ts` "a new database gets the default set" asserts `SCHEMA_VERSION` 6, `user_version` 6 and 94 rows. `phraseSetRepository.test.ts` "list" asserts `size: '32の型・64フレーズ'`. `App.test.tsx` "the sets in the app" checks the same text on screen | met | diff; tests pass |
| AC-3 | A database at version 3, 4 or 5 with the set in migrates to 6, keeps every row, and gains exactly the 24 new phrases | `expectNewPatternsAdded(3/4/5)` starts from 1 learner phrase, the 40 old pattern phrases and 1 attempt. After the migration it checks: version 6; 65 rows; the first 41 rows unchanged (`toEqual`); the 24 added rows have `setId` `chunks-1` and match the `chunkId`, native and target of `NEW_ENTRIES`; one shared `createdAt`; the attempt is kept. The v3 test also runs a second prepare and checks it adds nothing | met | diff; tests pass |
| AC-4 | With the set out, version 5 to 6 adds nothing; `phraseSets.add('chunks-1')` then adds 64 | "version 5 to 6 with the set out adds nothing": only `p1` remains; after `phraseSetRepository.add('chunks-1')`, `count` is 64 | met | diff; tests pass |
| AC-5 | All or none; a second prepare at 6 adds nothing | "adding the new patterns is all or none" throws on the 3rd insert, then checks 41 rows and no row of a new pattern. "a second prepare at version 6 adds nothing" checks all rows unchanged with `toEqual` | met | diff; tests pass |
| AC-6 | `CHUNKS_ADDED_IN_V6` is the twelve ids in order, at places 20 to 31 | "the patterns added in version 6" compares the 12 ids as a literal list and checks each against `CHUNK_SET.chunks[20+i].id` | met | diff; tests pass |
| AC-7 | Practice picks the first five patterns first on a new database | `practiceSelection.test.ts`: only the count (40 → 64) and its comment change; the assertion that the first five patterns come first is unchanged | met | diff; tests pass |
| AC-8 | Earlier tests still pass; only the listed numbers change; only the AC-1 test is renamed, none removed | Re-ran `npm run test`: 25 suites, 341 tests pass. The `-G` command prints nothing. The `:(glob)` command prints exactly the five files named in the spec. Each changed hunk maps to a test in the AC-8 list. Lint and typecheck exit 0 | met | verifier's commands; `verify.log` |
| AC-9 | Decision 004 says change 4, and nothing else changes | All six `grep -c` commands print 1. No `-\| 3 \|` line is removed. `docs` shows only the two decision 004 files. The `--stat` over screens, package files, assets, requirements and e2e prints nothing. Both titles changed as the spec says | met | verifier's commands |

## Files touched

- Changed: `docs/decisions/004-data-on-device.md`, `docs/decisions/004-data-on-device.ja.md`, `src/phraseSets/chunkSet.ts`, `src/storage/database.ts`, `src/storage/phraseSets.ts`, `src/App.test.tsx`, `src/phraseSets/chunkSet.test.ts`, `src/practiceSelection.test.ts`, `src/storage/database.test.ts`, `src/storage/phraseSetRepository.test.ts`
- Changes not in the spec: no (besides the evidence files under `.koba/evidence/045/`)
- Changes to tests or verification settings: tests changed only as the spec lists (AC-1, AC-8) and new tests added (AC-3 to AC-6). `.koba/verify.sh`, `.koba/config.json`, lint, jest and tsconfig are unchanged; no `.skip`, `.only` or `xit`

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak test (AC-3): the one attempt in the fixture belongs to the learner's phrase (`p1`), not to a pattern phrase, so "keeps every row" is not shown for attempts on set phrases. For v3 and v4 the test also does not check the `settings` and `set_tags` rows. Minor: the step adds rows only.
- Weak test (AC-3/4/5): `oldDatabase(5, …)` builds its v5 fixture by running `migrate` to the current version and then forcing `user_version = 5`. This holds only while v6 changes no schema; a future v7 that changes the schema would silently produce a wrong "v5" fixture.
- Conditional instructions in the spec: none. `.koba/log/` is empty.
- Run history: `.koba/evidence/045/run.md` records an earlier stopped run (AC-9's Japanese grep matched 2 lines). The spec was fixed upstream (#190/#191, merged into this branch at 3567032) and the AC-9 grep now prints 1. `run.md` is stale: it still says nothing was committed. `result.json` and `verify.log` reflect the passing run at 3567032.
- Conflicts with the project's testing rules: none. AC-8 names every existing test it changes (issue #174); the pathspec uses `:(glob)` (issue #171).

## Things for a human to check

- The wording of the 12 new patterns and their 24 phrases (pattern, gloss, Japanese, English) in `src/phraseSets/chunkSet.ts` (the spec's `human_check`).
- The points under "Decisions for a human" in the spec: none.
- The change cannot be undone: schema version 6 adds rows to existing devices, and an older build cannot open a v6 database. `result.json` flags `src/storage/**` for human review.
- `.koba/evidence/045/run.md` describes the earlier stopped run, not the final state. Decide whether to keep it as evidence text.

## Follow-ups

- `src/storage/database.test.ts`, `oldDatabase(5, …)`: build the v5 fixture from explicit v5 schema SQL, not from `migrate` followed by `PRAGMA user_version = 5`. As written, it breaks silently once a later version changes the schema.
- `src/storage/database.test.ts`, the AC-3 tests ("version 3/4/5 to 6 adds the new patterns"): add an attempt on a pattern phrase. Then "keeps every row" also covers attempts on set phrases.
