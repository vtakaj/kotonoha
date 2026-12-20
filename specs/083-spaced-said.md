---
id: 083
title: A phrase said comes again after 3, 7, 14, then 30 days, and goes back to もうちょい when it is missed
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/083-spaced-said.md
irreversible: []
issues: [345]
human_check: [the owner practises for a few days on a build after the merge and checks that phrases said on two days stop coming every day, that a phrase said and then missed shows as もうちょい on home and in 復習する]
---

## Purpose

言えた is "can say it now", not graduation (#345). A phrase said on two days or more should come less often, and less often again the longer its run of 言えた; when it is missed it goes back to もうちょい and comes often again. It is never dropped, so a phrase forgotten is noticed.

## Scope

- In scope: `src/leafState.ts`, `src/practiceSelection.ts`, `src/App.tsx` (the call of `selectPractice` only); `src/leaf.test.ts`, `src/practiceSelection.test.ts`, `src/dashboard.test.ts`
- Out of scope: every screen's look and text; the dashboard, pattern and today's-pattern code (they read `leafState` and follow it); `selectPatterns`; the storage; `docs/`; `design/`; `e2e/`

## The changes

1. **The leaf (`leafState`).** As today: the days of the latest run of 言えた give `turned` (2 days or more) or `turning` (1 day). New: when the latest result is a miss, the leaf is `turning` if the phrase was ever `turned` before (a run of 言えた on 2 days or more anywhere in its results), and `pale` otherwise. Export `runDays(results)`: the number of local calendar days in the latest run of 言えた (0 when the last result is a miss or there is none).
2. **The interval.** Export `intervalDays(days)`: 3 for 2 days or fewer, 7 for 3, 14 for 4, 30 for 5 or more. Export `isDue(results, now?)`: without `now`, true; otherwise the local calendar day of the last result plus `intervalDays(runDays(results))` is not after the local calendar day of `now`.
3. **The selection (`selectPractice(phrases, attempts, now?)`).** The groups become: never practised, missed (last result a miss), turning, turned and due, turned and not due. Order within a group as today. Without `now` every turned phrase is due, so the order is as today. Still at most `PRACTICE_SIZE`.
4. **もうちょい (`selectAlmost`).** The phrases whose leaf is `turning` (so a turned phrase that was missed is in it), the last attempt oldest first, at most `PRACTICE_SIZE`, as today.
5. **App.** 練習する passes the current time: `selectPractice(onPhrases, attempts, new Date())`.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | Turned (1, 2) then missed (3) is `turning`; missed again still `turning`; then said on 1 day `turning`; then on a 2nd day `turned`. Said on 1 then missed on 2 is `pale` | `src/leaf.test.ts`: "a turned phrase that is missed goes back to turning, not to pale", and "a miss at the end is pale" |
| AC-2 | `runDays` gives 0 for none and for a miss at the end, 1 for two 言えた on one day, 3 for 言えた on days 3, 4, 6 after a miss | `src/leaf.test.ts`: "runDays counts the days of the latest run of 言えた" |
| AC-3 | `intervalDays` of 1, 2, 3, 4, 5, 9 is 3, 3, 7, 14, 30, 30; a run of 2 days ending on day 2 at 23:00 is not due on day 4 at 23:59 and is due on day 5 at 0:01; a run of 3 days ending on day 5 is due on day 12, not on day 11; without `now` it is due | `src/practiceSelection.test.ts`: "a turned phrase comes again after 3, 7, 14, then 30 days, by the days in its run" |
| AC-4 | With `now` on day 10 the order is fresh, missed, turning, the due turned phrase, the not-due turned phrase (practised earlier); on day 12 both are due and go by time; without `now` they go by time; nine new phrases and one not-due phrase give the nine then it | `src/practiceSelection.test.ts`: "a turned phrase not due yet comes last, after the turned ones that are due" |
| AC-5 | `selectAlmost` includes the turned-then-missed phrase (after a turning phrase practised earlier); `selectPractice` puts it with the missed ones | `src/practiceSelection.test.ts`: "もうちょい includes a turned phrase that was missed" |
| AC-6 | On home the turned-then-missed phrase counts in もうちょい, the turning-then-missed one in まだ | `src/dashboard.test.ts`: "a turned phrase that was missed counts as もうちょい" |
| AC-7 | `App.tsx` calls `selectPractice(onPhrases, attempts, new Date())` and nothing else in it changes | `git diff origin/main...HEAD -- src/App.tsx` shows only that line |
| AC-8 | Existing tests: only "a miss at the end is pale" in `src/leaf.test.ts` changes (its second assertion becomes said on 1, missed on 2 → `pale`), and the imports of the three test files; every other existing test is unchanged and passes | `git diff -U0 origin/main...HEAD -- src/leaf.test.ts src/practiceSelection.test.ts src/dashboard.test.ts` |
| AC-9 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/083-spaced-said.md`, `work-items/083-spaced-said.md`, and files under `.koba/evidence/083/` |
| AC-10 | The checks pass | `.koba/verify.sh` passes |

(A prototype on main was tried before writing this spec: all 518 tests pass, and typecheck and lint pass; the six new tests fail without the changes in `src/leafState.ts`, `src/practiceSelection.ts` and `src/App.tsx`.)

## Decisions for a human

- The end of practice (「今日、言えた」) lists the phrases whose leaf rose, as today. A phrase once 言えた, then missed (so もうちょい), then said again stays もうちょい, so it is not listed; it is listed when it is 言えた again on a second day. The practice screen's code does not change.
- The intervals after 14 days: 30 days for a run of 5 days or more (the issue stops at "two weeks …"). Change `intervalDays` if another value is wanted.
- The criteria texts in the home proposal (#344, #342) say まだ is "never practised, or the last was 言えなかった"; after this spec a phrase once 言えた and then missed is もうちょい. The proposal should say so before #342 is specified.
