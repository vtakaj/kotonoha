# Evidence: spec 137 swaps keep their pattern

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: `human_review: false`, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-24T14:58:41Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | The verifier ran `git apply --check -R work-items/137-swaps-keep-pattern.patch` and compared the patch-id of `git diff origin/main...HEAD -- src` with the patch-id of the patch file | met | The reverse check passed. Both ids are `a3a9090b433757a681954b2a56cf90c6b1fd232c`, the value the spec gives |
| AC-2 | The new tests pass | `ac2.txt`, and the five new tests in `src/phraseSets/chunkSwaps.test.ts` | met | ac2.txt reads `Tests: 816 skipped, 5 passed, 821 total`. The five test names match the spec's list |
| AC-3 | The changed tests pass | `ac3.txt`, and the diffs of `src/swapCards.test.ts` and `src/Practice.test.tsx` | met | ac3.txt reads `3 passed`. The changes match the spec's table: `verb`/`object`/`part`, all nine labels, 目的語/動詞/〜の部分, and 目的語 for the missed card |
| AC-4 | The new tests fail without the change | `ac4.txt`, `.bak/`, `git status` | met | ac4.txt shows `3 failed, 816 skipped, 2 passed`, and the three that fail are the ones the spec names. Its last line is the AC-1 patch-id again. `.bak/` is gone, and `git status` lists only `.koba/evidence/137/` |
| AC-5 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | It lists only the five files in Scope. The spec and work-item files were already merged to main in #566, so they do not appear |
| AC-6 | The checks pass | `verify.log`, `result.json`, and the added and removed `it(` lines in the diff | met | verify.log shows lint, the type check and the unit tests ran, ending with `Tests: 821 passed, 821 total`. result.json has `ok: true`. The diff adds 5 tests and removes 3, a net of 2, and no other test file changed. The verifier did not re-run the tests on main to confirm its count of 819 |

## Files touched

- Changed: `src/phraseSets/chunkSwaps.ts`, `src/swapCards.ts`, `src/phraseSets/chunkSwaps.test.ts`, `src/swapCards.test.ts`, `src/Practice.test.tsx`
- Changes not in the spec: no
- Changes to tests or verification settings: tests yes, as the spec asks (5 added, 3 removed, 3 changed; the exception list `BREAKS_FIXED_PART` removed, which makes the check stricter). Verification settings: no (`.koba/`, `package.json`, lint and jest settings unchanged)

## Screenshots

None. The criteria ask for unit tests only (E2E is off the gate, `CLAUDE.md`, 2026-12-13). The simulator screenshots are a human check.

## Verifier's findings

- Weak tests:
  - "a number swap says a number that its base sentence does not (spec 137)" passes without checking anything if there are no `number` swaps. It does not check that at least one exists. The data has 6 today.
  - "The hard part is ~ (#557): every swap says "The hard part is" and changes what follows (spec 137)" only checks how the English and the Japanese start. Its name says the swap "changes what follows", but it does not check that the swap differs from its base sentence. The other new tests do cover that there are 3 swaps of 3 different kinds.
- Points that could not be checked from the evidence: the test count of 819 on main was not re-run.
- Conditional instructions in the spec:
  - "If the patch does not apply, stop and write a record": the patch applied, as AC-1 shows (the reverse check passes and the patch-ids match). No record was needed, and `.koba/log/` does not exist.
  - "Do not run `npm ci` or `npm install`": `package.json` and the lock file are not changed.
- Conflicts with the project's testing rules: none.

## Things for a human to check

- Read the 96 swaps in `src/phraseSets/chunkSwaps.ts`, with tables A and B of the spec as a guide. Check that each English sentence is natural work English, keeps the words of its 型 chip, changes what its label says, and that the Japanese says the same thing.
- On the simulator with the chunk set on, open a day whose pattern is 「The hard part is ~」 and press 練習する (or tap its notification). Check that the three labels read 「替えて言う・目的語」「替えて言う・時」「替えて言う・〜の部分」, and that each answer starts with 「The hard part is」 with the pattern's words coloured. The operator attaches screenshots of one swap card, before and after 答えを見る, in a comment on the pull request.

## Follow-ups

- In `src/phraseSets/chunkSwaps.test.ts`, the test "a number swap says a number that its base sentence does not (spec 137)" should also check that at least one `number` swap exists, so it cannot pass without checking anything.
- In `src/phraseSets/chunkSwaps.test.ts`, the test "The hard part is ~ (#557)…" does not check the "changes what follows" in its name. It should compare each swap's target with its base sentence.
