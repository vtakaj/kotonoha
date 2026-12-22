# Evidence: spec 108 today's amount of due and new phrases

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: `human_review: false`, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-22T02:25:38Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/108-today-amount.patch` | met | It succeeds. Every added and removed line of `git diff origin/main...HEAD` is identical to the patch (391 lines) |
| AC-2 | Nothing new is saved and no dependency is added | `git diff origin/main...HEAD -- src/storage package.json package-lock.json` | met | It prints nothing |
| AC-3 | The behaviour holds | A full `npx jest --json` run on HEAD, read test by test | met | All 14 new tests exist under the exact names in the spec and pass; so do the 6 existing tests the spec says change. `verify.log` records 732 passing |
| AC-4 | The tests catch the caps | `ac4a-due-max-21.txt`, `ac4b-new-max-6.txt` | met | (a) "the due phrases over 20 come the next day…" fails: expected `['m19']`, got `['m20']`. (b) "home says how many… 3 due and 5 of 6 new…" fails: expected 「今日の分 あと7問」, got 「あと8問」. Constants are back at 20 and 5 at HEAD |
| AC-5 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` | met | Only the six `src/` files in Scope; the spec, work item and patch were already on main |
| AC-6 | The checks pass, with 14 more tests | `verify.log`, `result.json`, a jest run on the merge-base `ca28bf6` | met | lint, type check and unit tests pass (exit 0) with 732 tests; the merge-base runs 718. 718 + 14 = 732 |

## Files touched

- Changed: `src/App.test.tsx`, `src/App.tsx`, `src/Practice.test.tsx`, `src/Practice.tsx`, `src/practiceSelection.test.ts`, `src/practiceSelection.ts`
- Changes not in the spec: no
- Changes to tests or verification settings: no change to verification settings. The 6 existing tests the spec names changed: four now wait for 「もう少し練習する」 instead of 「練習する」 (stricter), two expect index 1 instead of 0 in the dashboard order (the new R-33 test asserts `today-amount` at index 0). None checks less

## Screenshots

None (the spec asks for none; E2E is off the gate).

## Verifier's findings

- Weak tests: `src/practiceSelection.test.ts:509`, `expect([TODAY_DUE_MAX, TODAY_NEW_MAX]).toEqual([20, 5])`, only repeats the constants from the code. It is not the only check: the AC-4 evidence shows assertions on what is selected failing as well. Otherwise no test is skipped or conditional, and expected values are written out in full
- Points that could not be checked from the evidence: none beyond the human check below
- Conditional instructions in the spec:
  - "If the patch does not apply, stop and write a record": the patch-applied branch was taken. Specs 105 (`ee4a7f3`) and 107 (`ca28bf6`) are on main, the reverse check succeeds, the branch diff is identical to the patch, and no record exists
  - AC-4 "Then undo the change": done; HEAD has the original constants and the working tree had only the untracked evidence folder
- Conflicts with the project's testing rules: none. No criterion asks for E2E or a screenshot; the midnight test on home uses Jest fake timers; no test presses a button that the first press removed

## Things for a human to check

- The spec's `human_check`: the owner, on a phone, sees 「今日の分 あと N 問」 on home, practises until it reads 「今日の分は終わり」 and the button 「もう少し練習する」, and the next day sees a new amount
- What the new line on home and 「今日の分は終わり」 on the end screen look like; unit tests check only the font, size and colour

## Follow-ups

- In `src/practiceSelection.test.ts:509`, the assertion `expect([TODAY_DUE_MAX, TODAY_NEW_MAX]).toEqual([20, 5])` only repeats the implementation's constants; drop it or rely on the behaviour assertions that already catch the caps.
- About 80 lines of each AC-4 output, `.koba/evidence/108/ac4a-due-max-21.txt` and `ac4b-new-max-6.txt`, are sandbox noise ("ERROR: failed to copy trust settings of system certificate"); strip it when evidence is recorded so the Jest result is easy to read.
