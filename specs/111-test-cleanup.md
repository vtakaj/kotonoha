---
id: 111
title: Tests only: the notification mocks start each test from their defaults, and a check that repeats the caps goes
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/111-test-cleanup.md
irreversible: []
issues: [454, 456]
human_check: []
---

## Purpose

Two follow-ups of the verifier, both in tests:

- #456 (spec 109): the test of two overlapping replacements in `src/dailyNotice.test.ts` gives two mocks its own implementation and puts the defaults back at its own end. If it fails before that line, the next tests of the file run with its mocks.
- #454 (spec 108): `expect([TODAY_DUE_MAX, TODAY_NEW_MAX]).toEqual([20, 5])` in `src/practiceSelection.test.ts` only repeats the two constants. The caps are held by the assertions on what `todayAmount` gives, which AC-4 of spec 108 showed fail when a cap moves.

## Scope

- In scope: `src/dailyNotice.test.ts`, `src/practiceSelection.test.ts`
- Out of scope: every file that is not a test; every other test file; `docs/`; `e2e/`

## The change

The change is exactly what `work-items/111-test-cleanup.patch` makes: apply it with `git apply work-items/111-test-cleanup.patch` and change nothing else. The patch applies only once the implementation of spec 109 (#455) is merged into main; if it does not apply, stop and write a record instead of changing it. In words:

1. `src/dailyNotice.test.ts`: the `beforeEach` of the file sets the implementations of `cancelAllScheduledNotificationsAsync` (`async () => undefined`) and `scheduleNotificationAsync` (`async () => 'id'`), and the test "scheduleNotices › two replacements that overlap run one after the other: only the second plan stays scheduled" no longer sets them back at its end.
2. `src/practiceSelection.test.ts`: the line `expect([TODAY_DUE_MAX, TODAY_NEW_MAX]).toEqual([20, 5]);` goes from "today's amount (R-33) › at most 20 phrases due and at most 5 new, in the order of 練習する: the new first, then the due", and `TODAY_DUE_MAX` and `TODAY_NEW_MAX` go from the import.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/111-test-cleanup.patch` succeeds on the branch |
| AC-2 | Only the two test files change | `git diff --name-only origin/main...HEAD` prints only `src/dailyNotice.test.ts`, `src/practiceSelection.test.ts`, `specs/111-test-cleanup.md`, `work-items/111-test-cleanup.md`, `work-items/111-test-cleanup.patch`, and files under `.koba/evidence/111/` |
| AC-3 | The checks pass, with the same number of tests | `.koba/verify.sh` passes; the `Tests:` line of `npx jest` shows the same total as on `git merge-base origin/main HEAD` |

New tests: none.

Existing tests that change (2):
  - `src/dailyNotice.test.ts` › "scheduleNotices › two replacements that overlap run one after the other: only the second plan stays scheduled": the two lines at its end that set the mocks back go (the `beforeEach` of the file now does it).
  - `src/practiceSelection.test.ts` › "today's amount (R-33) › at most 20 phrases due and at most 5 new, in the order of 練習する: the new first, then the due": the line that compares the two constants with 20 and 5 goes.

(A prototype was made on the branch of spec 109 (`koba/109-notice-tests`, 736 tests): with the patch, `npx tsc --noEmit` and `npx oxlint --deny-warnings src` print no error and `npx jest` passes 736 tests. With `expect(scheduled).toEqual(['Second']);` changed to `['Wrong']`, `npx jest src/dailyNotice.test.ts` showed 1 failed, 9 passed.)

## Decisions for a human

- **No acceptance criterion checks behaviour.** No other test of `src/dailyNotice.test.ts` depends on the two implementations, so a failure of the overlap test does not break another test with or without the change; the change guards tests added later. AC-1 pins the change.

- **The second point of #454** (sandbox noise in the evidence files) is about how koba records evidence, not this repository, and is not handled here.
