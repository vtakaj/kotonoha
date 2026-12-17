---
id: 043
title: Test follow-ups, part 1 — stronger checks in the tests that specs 041 and 042 do not touch
status: done               # draft / approved / done (only a human can set approved)
work_item: work-items/043-test-follow-ups.md
irreversible: []
issues: [125, 129, 137, 143, 171]
human_check: [the two new rules for writing specs in CLAUDE.md (AC-12)]
---

## Purpose

Existing tests check what their names say, and fail with a message that points at the cause. Nothing the app does changes.

## Scope

- In scope: `src/appConfig.test.ts`; `src/storage/testDatabase.ts`; `src/storage/database.test.ts`; `src/storage/openDatabase.test.ts`; `src/speech.test.ts`; `src/practiceSelection.test.ts`; `src/Practice.test.tsx`; `e2e/practice.yaml`; `e2e/look.yaml`; `CLAUDE.md`
- Out of scope: any file under `src/` that is not a test, except `src/storage/testDatabase.ts`; `src/App.test.tsx`, `src/Icon.test.tsx` and `src/lookHelpers.testutil.ts` (follow-ups in them wait for part 2, after specs 041 and 042); `package.json`; the other E2E flows

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | When one of the four icon images differs from the prepared one, the failure names that image: the test compares one value that holds every image's name with whether it is equal (for example `[{ name, equal }]`) against the same list with every `equal` true (#125) | `src/appConfig.test.ts`: "the icon images are the prepared ones" |
| AC-2 | `src/storage/testDatabase.ts` exports a function that wraps a `DatabaseSync` as a `Database`; `createTestDatabase` uses it, and `src/storage/database.test.ts` uses it in place of its own copy. `createTestDatabase()` keeps its signature and behaviour, because spec 041's tests may call it (#129) | `git grep -n -F "from './testDatabase'" src/storage/database.test.ts` prints a line; `git grep -n -F "prepare(sql)" src/storage/database.test.ts` prints nothing; `npm run test` passes |
| AC-3 | A database at the current schema version is not changed by `migrate`: after `prepareDatabase` on an empty database, a second `migrate` resolves `{ created: false }` and leaves the schema (the `sql` of every row of `sqlite_master`) and every row of every table equal to what they were before the call (#129) | `src/storage/database.test.ts`: new test "a database at the current version is not changed" |
| AC-4 | "the chunk set is added once" finds the rows of the chunk set with a query on `setId = 'chunks-1'`, not through `chunkPhrases` (#137) | `src/storage/database.test.ts`: "the chunk set is added once"; `git grep -c "chunkPhrases(" HEAD -- src/storage/database.test.ts` prints one less than `git grep -c "chunkPhrases(" origin/main -- src/storage/database.test.ts` |
| AC-5 | In "an existing database keeps its phrases and gets the chunk set", the version 1 database with phrases is checked as the version 2 one is: its first two rows are compared in full (every column, `setId` and `chunkId` null), and every other row has `setId` `chunks-1` and a `chunkId` that is not null (#137) | `src/storage/database.test.ts`: "an existing database keeps its phrases and gets the chunk set" |
| AC-6 | On Android, the first argument given to `prepareDatabase` is the very object that `openDatabase()` returned, checked by identity (`toBe`), not `expect.anything()` and not by deep equality (the mock returns an equal-looking object on every call) (#135) | `src/storage/openDatabase.test.ts`: "the launch argument reaches prepareDatabase"; `git grep -n -F "expect.anything()" src/storage/openDatabase.test.ts` prints nothing |
| AC-7 | The test named "no voice key when no English voice is installed or the list fails" is renamed "no voice key when no English voice is installed", and it also asserts that `speak` does not throw (#143) | `src/speech.test.ts`: "no voice key when no English voice is installed" |
| AC-8 | The order of a pattern's phrases follows the order of its entries: a case where the two entries of a pattern are given in reverse order gives that pattern's `phrases` in that reverse order (#148) | `src/practiceSelection.test.ts`: "the patterns of a practice" |
| AC-9 | After もう一度, every step of the new showing is checked, each with the moment 1 ms before it: nothing at 1999 ms, the first word fresh at 2000, the second at 2240, the third at 2480, the fourth at 2720 ms. In the part where the phrase was answered, `time-left` has opacity 1 right after the second press (#119) | `src/Practice.test.tsx`: "もう一度 starts the showing again" |
| AC-10 | `expectIcon` reads the stroke colour from the elements under the icon that `within(button)` found, not with the screen-wide `propsUnder` (#169) | `src/Practice.test.tsx`: "もう一度 has the refresh icon", "聞く has the speaker icon", "やめる has the door icon"; `git grep -n -F "propsUnder(" src/Practice.test.tsx` prints nothing |
| AC-11 | `e2e/practice.yaml` waits for 「聞く」 once, not twice in a row. The comments in `e2e/look.yaml` and at the top of `e2e/practice.yaml` that speak of 5 seconds speak of the default delay of 2 seconds (#119) | `git grep -c "visible: '聞く'" e2e/practice.yaml` prints `e2e/practice.yaml:1`; `git grep -n -E "5-second|5 seconds" e2e/practice.yaml e2e/look.yaml` prints nothing |
| AC-12 | `CLAUDE.md` has two rules for writing specs: a pathspec for the unit tests is written `':(glob)src/**/*.test.ts*'`, because `'src/**/*.test.ts*'` misses the files directly under `src/` (#171); a spec that changes a style or a behaviour that existing tests assert names every such test it changes (#174), in a line that contains the words `names every existing test` | `git grep -n -F ":(glob)src/**/*.test.ts*" CLAUDE.md` prints a line; `git grep -n -F "names every existing test" CLAUDE.md` prints a line |
| AC-13 | No existing test is removed. The only test renamed is the one in AC-7, and the only new test is the one in AC-3. Only the files in scope change | `git diff --name-only origin/main...HEAD` lists only files in scope, `specs/043-test-follow-ups.md`, `work-items/043-test-follow-ups.md` and files under `.koba/`; `git diff --name-only -G "^[[:space:]]*test[.(]" origin/main...HEAD -- ':(glob)src/**/*.test.ts*'` prints only `src/speech.test.ts`; `git diff --name-only -G "^[[:space:]]*it[.(]" origin/main...HEAD -- ':(glob)src/**/*.test.ts*'` prints only `src/storage/database.test.ts`; `git grep -c -E "^[[:space:]]*it[(]" HEAD -- src/storage/database.test.ts` prints one more than the same command on `origin/main`, and `git grep -c -E "^[[:space:]]*test[(]" HEAD -- src/speech.test.ts` prints the same as on `origin/main` |
| AC-14 | Verification passes | `npm run verify` |

## Notes

- Points left for part 2 (after specs 041 and 042 are merged): #109; #119, sixth point (`reveal()` in `src/App.test.tsx`); #135, first point; #148, second point; #164; #169, first point; #174, first point.
- Points not done, with the reason, are in the work item: #115, and the second point of #143.

## Decisions for a human

- The two rules added to `CLAUDE.md` (AC-12) change how later specs are written; read them in the pull request of the work. The points that are dropped (#115, #143 second point) and moved to #86 are listed in the work item; the owner can reopen any of them.
