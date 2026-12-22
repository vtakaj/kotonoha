# Evidence: spec 114 tests only: the follow-ups of specs 110, 112 and 113, and day-list

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-22T05:17:19Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Whether the branch is exactly the patch | met | `git apply --check -R work-items/114-test-followups.patch` succeeds. The patch-id of `git diff origin/main...HEAD -- src` and the patch-id of the patch file are both `0195a80fa87e392bed908c6433955ee718d5821c`. origin/main is `0ed8568`, which is the merge of #467 (spec 113). |
| AC-2 | `src/App.tsx` changes only in the testID | The diff of `src/App.tsx` and a grep for the old testID | met | The diff has one removed line and one added line, `testID="day-said"` to `testID="day-list"`. `git grep -n day-said -- src e2e` prints nothing. |
| AC-3 | The new test catches a phrase with no Japanese in practice | The evidence file, plus the verifier's own re-run | met | `ac3.txt` shows the new test failing ("Unable to find an element with role: button, name: 1問 練習する", 1 failed). The verifier made the same change at `src/App.tsx:366`, got the same failure, then restored the file. |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | It lists only `src/App.test.tsx`, `src/App.tsx` and `src/calendarMonth.test.ts`. The spec and work-item files are already on main through #469. |
| AC-5 | The checks pass, with one more test | `verify.log`, plus test counts on the branch and on the base | met | `verify.log` shows lint, the type check and unit tests passing with 748 tests; `result.json` has `ok: true`. `npx jest` on HEAD: 748 passed; on the merge-base (`origin/main`): 747 passed. |

## Files touched

- `src/App.tsx`, `src/App.test.tsx`, `src/calendarMonth.test.ts` (changed)
- Changes not in the spec: no
- Changes to tests or verification settings: tests only, as the spec asks (1 new test, 13 existing tests changed). `.koba/`, `package.json`, the lint settings and the tsconfig are not changed. No test is removed, skipped or made `.only`. In `calendarMonth.test.ts`, `expect.objectContaining({ tries: 0 })` became `empty.tries === 0`: the same strength, and the `said` check now covers all four months.

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak test: "when the save fails, home says so and nothing opens" (`src/App.test.tsx`) checks that the message is gone after `advanceTimersByTime(4000)`, but not that it is still there just before 4 seconds, so a message that disappears straight away would also pass. The spec only asks that "the message goes", so this does not block the merge.
- Conditional instruction "if [the patch] does not apply, stop and write a record": the condition did not hold. The patch applied cleanly, as the AC-1 reverse check and the matching patch-id show, so the fallback was not taken.
- Conflicts with the project's testing rules: none. The time-dependent check uses Jest fake timers; no criterion asks for E2E or a screenshot; no test presses a removed button twice with `fireEvent`; the spec names all 13 existing tests it changes (issue #174).

## Things for a human to check

- The testID rename (`day-said` to `day-list`) is listed under "Decisions for a human" in the spec. No user sees it, and `e2e/` does not use it (confirmed with grep).

## Follow-ups

- `src/App.test.tsx`, "a phrase from the share menu › when the save fails, home says so and nothing opens": add a check that `share-message` is still shown just before 4000 ms (for example at 3999 ms), so the test pins the timing and not only that the message goes away.
