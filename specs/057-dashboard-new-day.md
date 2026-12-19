---
id: 057
title: Home moves to the new day at midnight and when the app comes back on a later day
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/057-dashboard-new-day.md
irreversible: []
issues: [224]
human_check: []
---

## Purpose

A learner who leaves the app open, or in the background, past midnight sees 今日, 続けて and today's cell of the four weeks for the new day, not for yesterday, without having to practise or reopen a screen first.

## Scope

- In scope: `src/App.tsx` (where `now` is set); a new test in `src/App.test.tsx`
- Out of scope: `src/dashboard.ts` (the figures are worked out from `now` as before); the practice screen; storage; the three other points of #224 (tests only; they stay open there)

## The changes

1. **At midnight.** While the app runs, a timer is set for the next local midnight (00:00:00 of the next day, from `now`). When it fires, `now` becomes the current time and the timer is set again for the following midnight. The timer is cleared when the component unmounts
2. **Back from the background.** When `AppState` changes to `active` and the local date of the current time differs from the local date of `now`, `now` becomes the current time (and the midnight timer is set again from it). The listener is removed when the component unmounts
3. **Nothing else.** `reload()` still sets `now` as before. Neither change reads storage again: the records do not change at midnight, only the day they are counted against

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | At midnight, home shows the new day | `src/App.test.tsx`: new test "home moves to the new day at midnight" — with fake timers, the system time at 23:59:00 on a day with one practice saved that day, home shows 今日 1; after `jest.advanceTimersByTime` past 00:00:00, without any press, home shows 今日 0, today's cell of the four weeks (the highlighted one, `isToday`) is the new date with 0回, and the count of `phrases.list` calls (a `jest.spyOn` on the mocked repository) does not change |
| AC-2 | Back from the background on a later day, home shows that day | new test "home moves to the new day when the app comes back" — with a practice saved at 10:00 on one day, home shows 今日 1; the system time is set to 10:00 two days later without running timers, an `AppState` `change` to `active` is sent, and home shows 今日 0 and 続けて 0, with no new `phrases.list` call; then `jest.advanceTimersByTime` past the next midnight moves today's highlighted cell one day on (the timer was set again from the new `now`) |
| AC-3 | Back from the background on the same day, nothing is redone | in the same test, before the jump: an `AppState` `change` to `active` on the same day leaves 今日 1, and `getGateway` reads are not called again (the `jest.spyOn` count of `phrases.list` does not change) |
| AC-4 | The timer and the listener are removed | new test "the midnight timer and the AppState listener are removed on unmount" — after `unmount()`, `jest.getTimerCount()` is back to what it was before `render`, and the `remove` of the subscription that `AppState.addEventListener` returned was called once |
| AC-5 | Existing tests are not changed | `git diff --numstat origin/main...HEAD -- src/App.test.tsx` shows 0 deleted lines |
| AC-6 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only `src/App.tsx`, `src/App.test.tsx`, `specs/057-dashboard-new-day.md`, `work-items/057-dashboard-new-day.md`, and files under `.koba/evidence/057/` |
| AC-7 | The checks pass | `.koba/verify.sh` passes |

## Decisions for a human

- None (2026-12-19: the owner asked to fix the first point of #224)
