---
id: 010
title: A practice is ten phrases, the ones that need it most
status: approved         # draft / approved / done (only a human can set approved)
work_item: work-items/010-practice-ten.md
irreversible: []         # hard-to-undo decisions (data shape, visibility, authentication, public API, dependencies)
---

## Purpose

A user with many phrases gets a practice short enough to finish, made of the phrases they have not practiced, could not say, or have not said for the longest time.

## Scope

- In scope: which phrases a practice starts with and in which order; the unit tests that describe it; the unit tests of `src/App.test.tsx` that assume practice starts with the newest phrase ("the list shows the leaf of each phrase", "the end of practice lists the leaves that turned", and the helper that starts a practice of two phrases), rewritten for the new order while keeping what they check
- Out of scope: a setting for the number 10; choosing phrases by hand; showing on the top screen what the next practice will contain; spaced-repetition intervals; the queue during practice (spec 006); the list's order; changes to the data shapes or to `src/storage/`; new dependencies

## Words used below

- "The results of a phrase" and "the state" are those of spec 007.
- "Last practiced" is the time of a phrase's newest result.
- "The selection" is the ordered list of phrases a practice starts with.
- Ties: where two phrases have the same time (registered, or last practiced), the one whose `id` sorts first comes first.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | The selection has all phrases when there are 10 or fewer, and exactly 10 when there are more | `src/practiceSelection.test.ts`: "at most ten" (with 3, 10 and 25 phrases) |
| AC-2 | The selection is ordered by group: phrases with no results, then phrases whose newest result is 「言えなかった」, then `turning`, then `turned` | `src/practiceSelection.test.ts`: "never practiced, then missed, then turning, then turned" (one phrase of each group, given in the reverse order) |
| AC-3 | Among phrases with no results, the one registered longest ago comes first | `src/practiceSelection.test.ts`: "the oldest new phrase first" |
| AC-4 | Within each of the other three groups, the phrase last practiced longest ago comes first | `src/practiceSelection.test.ts`: "the one practiced longest ago first" (two phrases in each group) |
| AC-5 | With more than 10 phrases, the 10 are the first 10 of that order: with 8 phrases never practiced, 5 missed and 4 turned, the selection is the 8 and then the 2 missed phrases practiced longest ago | `src/practiceSelection.test.ts`: "the cut falls inside a group" |
| AC-6 | The selection does not depend on the order in which phrases and results are given (ties are broken by `id`), nor on the current time: with the system clock set to two times a year apart, and with the inputs shuffled, it is the same | `src/practiceSelection.test.ts`: "the same inputs give the same selection" (sets the clock with `jest.setSystemTime`) |
| AC-7 | Pressing 「練習する」 starts practice with the selection: with 12 phrases never practiced, the screen shows 「残り 10」 and the native sentence of the phrase registered first | `src/App.test.tsx`: "practice starts with ten phrases, the oldest new one first" (the test moves the clock with `jest.setSystemTime` between registrations, so the times differ) |
| AC-8 | A phrase missed in one practice is first in the next when every other phrase has been said: with two phrases, one said and one missed 3 times, the next practice shows the missed phrase first | `src/App.test.tsx`: "what was missed comes first next time" (the clock is moved between registrations) |
| AC-9 | The list on the top screen is still newest first | `src/App.test.tsx`: "newer phrases appear at the top" still passes without edits |
| AC-10 | The behavior of spec 006 during practice is unchanged: the selection is made before practice opens and handed to the practice screen as its phrases, and `src/Practice.tsx` is not changed | The tests of `src/Practice.test.tsx` pass without edits, and `git diff --stat $(git merge-base origin/main HEAD) -- src/Practice.tsx` prints nothing |
| AC-11 | On the app, the existing flows still pass | `e2e/register.yaml`, `e2e/practice.yaml`, `e2e/attempts.yaml` and `e2e/smoke.yaml` pass without edits |
| AC-12 | `src/storage/` is unchanged and `package.json` has no new dependency | `git diff --stat $(git merge-base origin/main HEAD) -- src/storage package.json package-lock.json` prints nothing |

## Notes

- The selection is decided when 「練習する」 is pressed and does not change during that practice
- No E2E flow registers more than one phrase, so the limit of 10 and the order are checked in unit tests only. No screenshot is taken: nothing on the screen changes its look
- Phrase ids are random, so a test must not let a tie decide its result: every test of `src/App.test.tsx` whose result depends on the order of practice sets a distinct time with `jest.setSystemTime` before each registration (fake timers on), including the rewritten tests named in Scope
- Unit tests build their times from fixed dates and do not wait for real time; a test that sets the clock turns on Jest's fake timers first

## Decisions for a human

- The number 10, with no setting
- A `turned` phrase is practiced again only when fewer than 10 phrases are in the groups before it. With many phrases, a turned leaf may not come up for a long time
- Among phrases never practiced, the oldest comes first, so a phrase registered today may not be in today's practice when more than 10 are waiting
