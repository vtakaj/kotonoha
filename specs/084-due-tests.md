---
id: 084
title: The tests check that a turned phrase not due goes last behind phrases already practised, and that 練習する reads the clock
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/084-due-tests.md
irreversible: []
issues: [354]
human_check: []
---

## Purpose

Spec 083's verifier noted two points the tests do not check (#354): the nine-new-phrases case passes without the change, and no test checks that 練習する passes the current time to `selectPractice`. This spec adds those checks. The app does not change.

## Scope

- In scope: `src/practiceSelection.test.ts` (the test "a turned phrase not due yet comes last, after the turned ones that are due" only), `src/App.test.tsx` (one test added at the end)
- Out of scope: every file under `src/` other than these two test files; `e2e/`

## The changes

1. **`src/practiceSelection.test.ts`**, in "a turned phrase not due yet comes last…": the nine phrases are practised after the not-due phrase: the first five said on day 5 and day 6 (turned, due on day 9, so due by day 10), the other four said on day 9 (turning). With `now` on day 10 the order is the four turning, the five turned, then `notdue`. Without `now` it is the four turning, `notdue`, then the five turned (by time).
2. **`src/App.test.tsx`**, a test added after the last line: with the test database and fake timers, phrase あとで/Later is said on days 1, 2, 3 of June 2026 and いま/Now on days 4 and 5; the clock is set to day 9. After 練習する, いま is shown, あとで is not, and 「残り 2」 is shown.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | The selection test checks the nine practised phrases with and without `now` as in change 1, and passes; the assertion of the nine phrases with `now` on day 10 alone fails if `isDue` ignores `now` | `src/practiceSelection.test.ts`: "a turned phrase not due yet comes last, after the turned ones that are due" passes. Then make `isDue` return true always, remove the first assertion of that test (`at10` with the five phrases) in the working tree, run the test, record in `.koba/evidence/084/` that it fails on the nine-phrase assertion, and revert both |
| AC-2 | The App test passes; it fails if `App.tsx` calls `selectPractice` without `new Date()` | `src/App.test.tsx`: "練習する puts a turned phrase not due yet after one that is due" passes. Then remove `new Date()` from the call in `App.tsx` in the working tree, run the test, record in `.koba/evidence/084/` that it fails, and revert |
| AC-3 | In `src/practiceSelection.test.ts` only the nine-new-phrases block of that test changes; in `src/App.test.tsx` lines are added only after the last line of the file on origin/main | `git diff -U0 origin/main...HEAD -- src/practiceSelection.test.ts src/App.test.tsx` |
| AC-4 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only the two test files, `specs/084-due-tests.md`, `work-items/084-due-tests.md`, and files under `.koba/evidence/084/` |
| AC-5 | The checks pass | `.koba/verify.sh` passes |

(A prototype on the spec 083 branch was tried before writing this spec: all 519 tests pass, and typecheck and lint pass. Without `new Date()` in `App.tsx` the App test fails; with `isDue` ignoring `now` the selection test fails.)

## Decisions for a human

- None open.
