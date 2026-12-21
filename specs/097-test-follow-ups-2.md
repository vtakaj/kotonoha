---
id: 097
title: The tests of the step from version 9 to 10 start from a version 9 database built from the version 9 steps, and register.yaml checks the absence of 練習する by an id and reaches 自分のフレーズ the way the app now does
status: approved            # draft / approved / done (only a human can set approved)
work_item: work-items/097-test-follow-ups-2.md
irreversible: []
issues: [414, 417]
human_check: [the owner runs `npm run e2e:ios` and sees the flow `register` pass]
---

## Purpose

The verifier of spec 096 (#417) and that of spec 095 (#414) each left a test point. The tests of version 10 make their version 9 device by deleting the new rows from a version 10 database, which cannot show a difference between version 9 and version 10 data; and one absence check in an e2e flow passes whatever the label is. While fixing the second, the flow `register` was run on the simulator and was found to stop at its first check: since home was simplified, the empty home shows neither 「最初の1枚から。」 nor フレーズを足す, which are now in the contents of 自分のフレーズ. This spec closes both points and brings that flow up to date. Nothing the user sees changes.

## Scope

- In scope: `src/storage/testDatabase.ts` (a helper); `src/storage/database.test.ts`; `src/App.test.tsx`; `e2e/register.yaml` (the whole flow, see change 4); `src/App.tsx` (one attribute, see change 4)
- Out of scope: `src/storage/database.ts` and `src/storage/phraseSets.ts` (no "up to" argument, no exported step); every other file under `src/`; the other e2e flows; `docs/`; `design/`

## The changes

1. **`src/storage/testDatabase.ts`** exports `versionNineDatabase(): Promise<Database>`: an in-memory database on which the shipped `migrate` runs through a wrapper whose `execAsync` ignores the SQL that sets `user_version = 10` (so only the steps up to 9 run), then `addChunkSet(CHUNK_SET)`, `addMoreSets(MORE_SETS)` and `addPhraseSet(DEFAULT_SET)`, the calls `prepareDatabase` made at version 9. It throws if the version is not 9 after the steps. The result has no phrase, tag or OFF row of 体調が悪いとき.
2. **`src/storage/database.test.ts`**, describe "the sets of spec 096" › "version 9 to 10 adds 体調が悪いとき, off, and keeps every row": `db` is `await versionNineDatabase()`; the `DELETE` and `PRAGMA user_version = 9` statement is gone. Everything after it (the rows of one's own, the checks) is unchanged.
3. **`src/App.test.tsx`**, describe "the sets of spec 096", helper `upgradedFromNine`: the database is `versionNineDatabase()` (not `bothSetsDatabase()` and a delete), it asserts version 9 and 0 phrases of `feeling-unwell`, runs `prepareDatabase`, asserts 10 phrases of `feeling-unwell` (it does not check the version after `prepareDatabase`), and gives the database to the next `App` with `openDatabase` mocked once, as `bothSetsDatabase` does. It returns `{ db, spy }` as before.
4. **`src/App.tsx`**: the 練習する `Button` of home gets `testID="practise-button"`. **`e2e/register.yaml`** is brought up to the app as it is: after the launch with no default set, it asserts `はじめて／言えず` visible (the empty home) and `assertNotVisible` with `id: 'practise-button'`; it opens フレーズ集 › `自分のフレーズを開く`, asserts 「最初の1枚から。」, taps `id: 'set-add-phrase'`, and registers Hello-ja / Hello-en as before (same inputs, 登録, 足しました, 閉じる, the answer shown, 「最初の1枚から。」 gone); then 戻る › ホーム and `assertVisible` with `id: 'practise-button'`, so the absence check at the start is known to bind to a real element; after `stopApp` and `launchApp` it opens 自分のフレーズ again and finds the phrase. Screenshots keep the names 009-home-empty and 009-register; 011-home becomes 011-set. Two new tests in a new describe at the end of `src/App.test.tsx`, "the id of the 練習する button (spec 097)": "with phrases on, the 練習する button of home has the id practise-button" (it is the element that `getByRole('button', { name: '10問 練習する' })` gives) and "with no phrase on, home has no element with the id practise-button".

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | The helper exists and builds a version 9 database | `git grep -n "export async function versionNineDatabase" -- src/storage/testDatabase.ts` prints 1 line; `git grep -n "user_version = 10" -- src/storage/testDatabase.ts` prints 1 line (the held-back step); `git grep -n "await migrate(" -- src/storage/testDatabase.ts` prints a line inside `versionNineDatabase` (the shipped steps are run, not copied); `git grep -n "throw new Error" -- src/storage/testDatabase.ts` prints a line inside `versionNineDatabase` (it throws unless the version is 9) |
| AC-2 | The tests of version 10 no longer delete rows to make version 9 | `git grep -n "DELETE FROM phrases WHERE setId = 'feeling-unwell'" -- src` prints nothing; `git grep -c "versionNineDatabase" -- src/storage/database.test.ts src/App.test.tsx` prints 2 for `database.test.ts` (import and use) and at least 1 for `App.test.tsx`, where the helper `upgradedFromNine` calls `versionNineDatabase()` |
| AC-3 | The database test passes on the real version 9 build | `src/storage/database.test.ts`, describe "the sets of spec 096": "version 9 to 10 adds 体調が悪いとき, off, and keeps every row" passes |
| AC-4 | The screen test passes on the real version 9 build | `src/App.test.tsx`, describe "the sets of spec 096": "an existing device upgraded from version 9 shows 体調が悪いとき after the eight, off, with its size and tag" passes |
| AC-5 | Both tests fail when the version 10 step does not run for an existing database | Change `if (before < 10) await addMoreSets(db, [HEALTH_SET]);` in `prepareDatabase` (`src/storage/phraseSets.ts`) to `if (before < 10 && created) await addMoreSets(db, [HEALTH_SET]);` in the working tree (a new database still gets the set), run `npx jest src/storage/database.test.ts src/App.test.tsx -t "version 9 to 10 adds|upgraded from version 9"`, record in `.koba/evidence/097/` the Jest output, which must show exactly two failures: the first test at `expect(after).toHaveLength(before.length + 10)` (the received value equals `before.length`), the second at `expect(await setCount(db, 'feeling-unwell')).toBe(10)` in `upgradedFromNine` (expected 10, received 0); and revert |
| AC-6 | The database test fails when the version 10 step of `migrate` is skipped | Change `if (current < 10) {` in `migrate` (`src/storage/database.ts`) to `if (current < 10 && current < 0) {` in the working tree, run the same command, record in `.koba/evidence/097/` the Jest output, which must show the failure of "version 9 to 10 adds 体調が悪いとき, off, and keeps every row" at `expect(await version(db)).toBe(10)` (expected 10, received 9); and revert. The screen test is not expected to fail here (it does not read the version), and the output may show it passing |
| AC-7 | The button has the id, and the flow asserts it absent on the empty home and present after a phrase is registered | `git grep -c 'testID="practise-button"' -- src/App.tsx` prints 1; the two tests of describe "the id of the 練習する button (spec 097)" pass; `git grep -c "id: 'practise-button'" -- e2e/register.yaml` prints 2, the first under `- assertNotVisible:` and the second under `- assertVisible:`; `git grep -nF "[0-9]+問" -- e2e/register.yaml` prints nothing; `git grep -n "tapOn: 'フレーズを足す'" -- e2e/register.yaml` prints nothing |
| AC-8 | Only that flow changes | `git diff --name-only origin/main...HEAD -- e2e` prints only `e2e/register.yaml`; `git diff -U0 origin/main...HEAD -- src/App.tsx` shows one line removed and one added, the `Button` of 練習する, which differs only by `testID="practise-button"` |
| AC-9 | Existing tests change only as listed below; every other test passes unchanged | `git diff -U0 origin/main...HEAD -- ':(glob)src/**/*.test.ts*'` has hunks only in the tests and helper named below, the import line of `database.test.ts`, and the new describe at the end of `src/App.test.tsx` |
| AC-10 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only `src/storage/testDatabase.ts`, `src/storage/database.test.ts`, `src/App.test.tsx`, `src/App.tsx`, `e2e/register.yaml`, `specs/097-test-follow-ups-2.md`, `work-items/097-test-follow-ups-2.md`, and files under `.koba/evidence/097/` |
| AC-11 | The checks pass, with two more tests than on origin/main | `.koba/verify.sh` passes; the unit test count is the count on the base branch plus 2, the two tests of AC-7 |

Existing tests that change (only as below; nothing else they check changes):

- `src/storage/database.test.ts`, import line: `versionNineDatabase` is imported with `wrapDatabase`
- `src/storage/database.test.ts`, "the sets of spec 096" › "version 9 to 10 adds 体調が悪いとき, off, and keeps every row": the first lines that made the database (change 2)
- `src/App.test.tsx`, "the sets of spec 096", helper `upgradedFromNine` (change 3); the test that calls it, "an existing device upgraded from version 9 shows 体調が悪いとき after the eight, off, with its size and tag", does not change itself
- `src/App.test.tsx`: the new describe "the id of the 練習する button (spec 097)" at the end, two tests (change 4)

`e2e/` is outside the gate, and no criterion asks the gate to run a flow. Before this spec was written, the new `register.yaml` was run with Maestro on the iOS simulator against a debug build of the prototype (not the Release build of `npm run e2e:ios`), and every step passed; the old flow failed at its first check, `assertVisible: '最初の1枚から。'`. The Release run is the owner's `human_check`.

(A prototype on origin/main was tried before writing this spec: 623 tests pass, and typecheck and lint pass. The breaks of AC-5 and AC-6 were seen to fail as described. Of the flows, only `register` was run, as said above.)

## Decisions for a human

- **An id in `src/App.tsx`, not a label regex.** The 練習する button of home had no id, and a regex on its label cannot be shown to match from the flow itself. One attribute, `testID="practise-button"`, makes the absence check bind to the element; two unit tests keep the id from being renamed unnoticed. If the owner prefers `src/App.tsx` untouched, the alternative is to keep the regex in `register.yaml`, relying on `default-set.yaml`, which asserts the same regex visible on a real label; then the absence check stays only as sure as that other flow.
- **The helper holds back the version 10 step by wrapper, and `database.ts` is not changed.** `migrate` has no "up to" argument and the steps are not exported. Because the wrapper skips the whole SQL string of step 10, a later change that puts tables or columns in that step is skipped with it, as intended. If the owner wants `migrate` to take a target version, that is a change to the app and a later spec.
- **This spec departs from the rule in `CLAUDE.md` that a spec does not ask for an E2E flow.** #414 is a point about a flow, so the flow is changed, and AC-7 and AC-8 check only its text with `git grep`; the gate does not run it, and the screenshot names are kept as the flow had them (009-home-empty, 009-register) except 011-home, which becomes 011-set because the flow no longer ends on home. Whether the flow passes is the owner's `human_check` alone. Spec 095 did the same (its AC-4 checked the e2e matchers by `git grep`). If the owner does not accept this, the flow part can be moved out and #414 closed by the unit tests of the id alone.
- **The flow `register` is rewritten, not only one line.** It could not run since home was simplified (see Purpose). The flow now goes through フレーズ集 › 自分のフレーズ, where the app puts 「最初の1枚から。」 and フレーズを足す. The other nine flows stop too, for the same reason (#418); they are not changed here, and a later spec (098) brings them up to date.
