# Evidence: spec 107 study time and phrases said, on home and the calendar

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: required (files under `src/storage/**`: `src/storage/attemptRepository.ts`, `src/storage/attemptRepository.test.ts`, `src/storage/database.ts`, `src/storage/database.test.ts`, `src/storage/testDatabase.ts`, `src/storage/types.ts`; the database goes to version 11, a column `durationMs` on `attempts`)
- koba version: v0.11.0
- Date and time: 2026-12-22T02:09:03Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/107-study-time.patch` | met | It succeeds. The patch applied to HEAD~1 in a temporary index gives a tree identical to `HEAD^{tree}`, so the commit is exactly the patch |
| AC-2 | No new dependency | `git diff origin/main...HEAD -- package.json package-lock.json` | met | Prints 0 bytes |
| AC-3 | The behaviour above holds | The 31 new tests named in the spec | met | Re-run with `-t 'R-31'`: 31 passed, all names match the spec, none skipped. `verify.log` shows 718 passed. Each test compares exact values |
| AC-4 | The test of home catches a time not cut at 60 s | `.koba/evidence/107/ac4-mutation-jest.txt`, and the verifier's own re-run | met | The evidence shows the named test failing with expected "2分" and received "3分". The verifier repeated the mutation in a temporary copy of HEAD: same failure. The working tree is clean, so the change was undone |
| AC-5 | Old rows keep their place and get no time | `src/storage/database.test.ts`, "version 10 to 11 adds durationMs, and every attempt saved before keeps its row with no time" | met | It passes. It starts from a real version-10 schema (`versionTenDatabase`), checks the old columns, both full rows with `durationMs: null`, that no phrase changes, and that `list()` returns no `durationMs` |
| AC-6 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | Only the 12 in-scope `src/` files. The spec and work-item files are already on main (#448); the evidence folder was untracked at the time |
| AC-7 | The checks pass, with 31 more tests | `.koba/verify.sh` result and test totals | met | `result.json` has ok:true, exit 0. Lint and typecheck re-run clean. Tests on HEAD: 718; on the merge base `ee4a7f3`, from a `git archive` copy: 687. 687 + 31 = 718. No test from the base is missing on HEAD |

## Files touched

- `src/App.tsx`, `src/App.test.tsx`, `src/Practice.tsx`, `src/Practice.test.tsx`, `src/studyTime.ts` (new), `src/studyTime.test.ts` (new), `src/storage/database.ts`, `src/storage/database.test.ts`, `src/storage/attemptRepository.ts`, `src/storage/attemptRepository.test.ts`, `src/storage/types.ts`, `src/storage/testDatabase.ts`
- Changes not in the spec: no (HEAD's tree equals HEAD~1 plus the patch)
- Changes to tests or verification settings: tests yes, as the spec lists: `onMark` checks gain `expect.any(Number)`; the "last child of home" checks become "last two are `scene-row`, `dash-week`"; the version checks go from 10 to 11 and inserts name their columns. `versionNineDatabase` was rewritten to use `migratedTo(9)`, which behaves the same; the version 9 to 10 tests still pass. Verification settings (`.koba/verify.sh`, `.koba/config.json`, lint settings): no

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests: none among the 31 new tests. They compare exact values: milliseconds, full text lists of `dash-week` and `dash-study`, rows read from the database. The existing `onMark` checks now use `expect.any(Number)` for the time; that is looser, but the spec asks for it, and the new tests check the exact time
- Points that could not be checked from the evidence: the `irreversible` claim that an older build keeps working on a version-11 database is not covered by a test. From the code, the old `add` names its four columns and the old `migrate` skips steps at a higher version, but this was not tested
- Conditional instructions in the spec: "if the patch does not apply, stop and write a record" — both prerequisites are in `origin/main` (#445 is `ee4a7f3`, #447 is `c66abed`) and the patch applied without changes (same tree), so the "applies" branch was taken and no record was due. AC-4 "then undo the change": done, the working tree had only the untracked evidence folder
- Conflicts with the project's testing rules: none (no E2E or screenshot asked for; time is checked with Jest fake timers; no second `fireEvent` press on an unmounted button; the spec lists the existing tests it changes)

## Things for a human to check

- The spec's `human_check`: the owner, on a phone with a new build, practises a few cards and sees the time and the phrases on home and on the calendar, with the note that earlier practice has no time
- A wording detail: "The change" item 3 of the spec says 「H時間M分」 from 60 minutes, but `minutesText` shows 「1時間」 when the minutes are a whole hour, not 「1時間0分」. This comes from the patch and is asserted in `src/studyTime.test.ts`
- The `irreversible` claim that an older build keeps working on a version-11 database is untested (see above)

## Follow-ups

- None
