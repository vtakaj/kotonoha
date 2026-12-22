---
id: 109
title: Tests only: the notification schedule follows a new day and the sets, a tap closes フレーズ集, and replacements run one at a time
status: done                 # draft / approved / done (only a human can set approved)
work_item: work-items/109-notice-tests.md
irreversible: []
issues: [446]
human_check: []
---

## Purpose

The follow-up of spec 105 (#446) asks for tests of three behaviours that spec 105 has but does not test. Nothing the app does changes.

## Scope

- In scope: `src/App.test.tsx`, `src/dailyNotice.test.ts`
- Out of scope: every file that is not a test; every other test file; `docs/`; `e2e/`

## The change

The change is exactly what `work-items/109-notice-tests.patch` makes, on top of specs 105 to 108: apply it with `git apply work-items/109-notice-tests.patch` and change nothing else. The patch applies only once the implementations of specs 105, 107 and 108 are merged into main; if it does not apply, stop and write a record instead of changing it. Four tests are added, three in the describe "the daily notification (R-35, #294)" of `src/App.test.tsx` and one in the describe "scheduleNotices" of `src/dailyNotice.test.ts`. No existing test changes.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/109-notice-tests.patch` succeeds on the branch |
| AC-2 | Only tests change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/109-notice-tests.md`, `work-items/109-notice-tests.md`, `work-items/109-notice-tests.patch`, and files under `.koba/evidence/109/` |
| AC-3 | The new tests pass | the four tests below pass |
| AC-4 | Each new test catches what it is for | In the working tree, make each change below, run the command, record the Jest output in `.koba/evidence/109/` (it must show the named test failing), then undo the change: (a) in `src/App.tsx`, remove `now, ` from the dependency list `[noticeOn, loaded, chunkEntries, offIds, attempts, now, noticeMinutes]` of the `useMemo` of the notice plan; run `npx jest src/App.test.tsx -t "the schedule is replaced at a new day"`. (b) in `src/App.tsx`, change `planNotices({ entries: chunkEntries.filter((e) => !offIds.has(e.phrase.id)), attempts` to `planNotices({ entries: chunkEntries, attempts`; run `npx jest src/App.test.tsx -t "the schedule is replaced when a phrase set is turned off and on"`. (c) in `src/App.tsx`, delete the line `closeContents();` in `startNoticePractice`; run `npx jest src/App.test.tsx -t "a tapped notification closes the contents of a set"`. (d) in `src/dailyNotice.ts`, change `queue = queue.then(() => replaceSchedule(notices)).catch(() => {});` to `queue = replaceSchedule(notices).catch(() => {});`; run `npx jest src/dailyNotice.test.ts -t "two replacements that overlap"` |
| AC-5 | The checks pass, with 4 more tests | `.koba/verify.sh` passes; the `Tests:` line of `npx jest` shows the total on `git merge-base origin/main HEAD` plus 4 |

New tests (4):
  - `src/App.test.tsx` › "the daily notification (R-35, #294) › the schedule is replaced at a new day: at midnight the plan counts from the new day"
  - `src/App.test.tsx` › "the daily notification (R-35, #294) › the schedule is replaced when a phrase set is turned off and on: with no chunk on the device nothing is scheduled"
  - `src/App.test.tsx` › "the daily notification (R-35, #294) › a tapped notification closes the contents of a set and the フレーズ集, then starts the practice; home is where it ends"
  - `src/dailyNotice.test.ts` › "scheduleNotices › two replacements that overlap run one after the other: only the second plan stays scheduled"

(A prototype was made on a local base of main with the patches of specs 105 to 108: `npx tsc --noEmit` and `npx oxlint --deny-warnings src` print no error and `npx jest` passes 736 tests, 732 + 4. Each change of AC-4 made only its test fail.)

## Decisions for a human

- **The three points of #446 are one spec,** since each adds tests only.
