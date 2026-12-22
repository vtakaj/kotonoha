---
id: 114
title: Tests only: the follow-ups of specs 110, 112 and 113, and the day list named for what it shows
status: done                 # draft / approved / done (only a human can set approved)
work_item: work-items/114-test-followups.md
irreversible: []
issues: [461, 466, 468]
human_check: []
---

## Purpose

The points the verifier left on specs 110 (#461), 112 (#466) and 113 (#468). All are in tests, but one: the testID `day-said` of the panel of a day on the calendar, which since spec 112 lists every phrase practised, becomes `day-list`.

## Scope

- In scope: `src/App.tsx` (the testID only), `src/App.test.tsx`, `src/calendarMonth.test.ts`
- Out of scope: every other line of `src/App.tsx`; every other file; `docs/`; `e2e/`

## The change

The change is exactly what `work-items/114-test-followups.patch` makes, on top of spec 113: apply it with `git apply work-items/114-test-followups.patch` and change nothing else. The patch applies only once the implementation of spec 113 (#467) is merged into main; if it does not apply, stop and write a record instead of changing it. In words:

1. **#461** (`src/App.test.tsx`, share menu): "when the save fails" also checks that home stays, nothing is saved, and the message goes after 4 seconds; "on 意味を足す the meaning is added…" also checks that the pencil then opens 「フレーズを直す」; "the same text shared again…" also checks that the message comes before `home-bottom` in the tree; a new test puts a shared phrase with no Japanese beside one that can be practised, and checks that the round and today's amount have only the other one.
2. **#466**: in `src/calendarMonth.test.ts`, "the totals of a month: every try" checks that no month, the empty one included, has the key `said`; in `src/App.tsx` the testID `day-said` becomes `day-list`, with every use of it in `src/App.test.tsx`.
3. **#468** (`src/App.test.tsx`): "the card practises today's pattern" also checks that there is no `today-cheer` after practice.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/114-test-followups.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/114-test-followups.patch` |
| AC-2 | `src/App.tsx` changes only in the testID | `git diff origin/main...HEAD -- src/App.tsx` has one removed and one added line, `testID="day-said"` to `testID="day-list"`; `git grep -n "day-said" -- src` prints nothing |
| AC-3 | The new test catches a phrase with no Japanese in practice | In the working tree, change `!offIds.has(p.id) && p.native !== ''` in `src/App.tsx` to `!offIds.has(p.id)` and run `npx jest src/App.test.tsx -t "a phrase with no Japanese, among"`. Record the output in `.koba/evidence/114/ac3.txt`; it must show that test failing. Then undo the change |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/114-test-followups.md`, `work-items/114-test-followups.md`, `work-items/114-test-followups.patch`, and files under `.koba/evidence/114/` |
| AC-5 | The checks pass, with one more test | `.koba/verify.sh` passes; the `Tests:` line of `npx jest` shows the total on `git merge-base origin/main HEAD` plus 1 |

New tests (1):
  - `src/App.test.tsx` › "a phrase from the share menu (R-34, #390) › a phrase with no Japanese, among phrases that can be practised, is never a question and is not in today's amount"

Existing tests that change (13):
  - `src/App.test.tsx` › "a phrase from the share menu (R-34, #390) › on 意味を足す the meaning is added and the English is corrected, and the phrase can then be practised": the pencil opens フレーズを直す.
  - `src/App.test.tsx` › "a phrase from the share menu (R-34, #390) › the same text shared again says 「もうあります」 and saves nothing; the message goes after a few seconds": the message is before `home-bottom`.
  - `src/App.test.tsx` › "a phrase from the share menu (R-34, #390) › when the save fails, home says so and nothing opens": home stays, nothing saved, the message goes.
  - `src/App.test.tsx` › "the card practises today's pattern": no `today-cheer`.
  - `src/calendarMonth.test.ts` › "the totals of a month: every try": no month has `said`.
  - `day-said` becomes `day-list` in: `src/App.test.tsx` › "the footer and the calendar › home keeps the ways into practice, has no leaves and no 復習する, and loses what moved to the calendar"; "the footer and the calendar › the calendar shows what moved off home, in order, and only the days and the months can be pressed"; "the month view of the calendar › ＜ and ＞ go through the months, from the month of the first try to this month"; "the month view of the calendar › with no try at all, the month is this month and neither ＜ nor ＞ moves"; "the month view of the calendar › today is chosen when the calendar opens, and its list shows the phrases practised, each once, the last practised first"; "what can be tapped is raised, what is only shown is flat › the panels of the calendar are flat; the days stay as they were"; "one flat look on every screen › home, the calendar and the settings: what is tapped has a face and a 2-point border, what is shown is flat"; "study time (R-31) › the calendar sums the chosen day, the month and its year, with no note on the time (#462)". The helper `phraseTexts` of "the month view of the calendar" reads `day-list` too.

(A prototype was made on the branch of spec 109 with the patches of specs 110 to 113 applied (747 tests): with the patch, `npx tsc --noEmit` and `npx oxlint --deny-warnings src` print no error and `npx jest` passes 748 tests; with the change of AC-3, the new test fails.)

## Decisions for a human

- **The testID is renamed** although this is otherwise a spec of tests: it is not seen by a user, and `e2e/` does not use it (`git grep day-said -- e2e` prints nothing).
