---
id: 066
title: The tests of spec 057 prove the midnight timer is set again on return, and that the phrase reads are counted
status: done                 # draft / approved / done (only a human can set approved)
work_item: work-items/066-057-test-followups.md
irreversible: []
issues: [247]
human_check: []
---

## Purpose

The follow-ups of spec 057 (#247) are closed: the test of the app coming back fails if the midnight timer is not set again, and the "no new read" checks cannot pass when the spy counts nothing.

## Scope

- In scope: `src/App.test.tsx` only, the two tests named below
- Out of scope: any file that is not a test; other tests

## The changes

1. **The timer is set again** ("home moves to the new day when the app comes back"). The time set before the second `active` changes from `new Date(2026, 6, 3, 10)` to `new Date(2026, 6, 3, 23, 59)`, and the final advance changes from `15 * 60 * 60 * 1000` to `61 * 1000`. The timer armed at the first render (7/1 12:00, about 12 hours) cannot fire within 61 seconds, so `7月4日 0回` only shows if the return set a new timer. The asserts between the two steps stay as they are (they hold at 23:59 as at 10:00).
2. **The reads are counted** ("home moves to the new day at midnight" and "home moves to the new day when the app comes back"). Right after `const before = reads.n;` add `expect(before).toBeGreaterThan(0);`.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | The return test uses the late time and the short advance | "home moves to the new day when the app comes back" contains `new Date(2026, 6, 3, 23, 59)` and `jest.advanceTimersByTime(61 * 1000)`; `15 * 60 * 60 * 1000` and `new Date(2026, 6, 3, 10)` are gone from it |
| AC-2 | Both tests check that reads were counted | Both named tests contain `expect(before).toBeGreaterThan(0);` right after `const before = reads.n;` |
| AC-3 | Only the two tests change | `git diff --name-only origin/main...HEAD` prints only `src/App.test.tsx`, `specs/066-057-test-followups.md`, `work-items/066-057-test-followups.md`, and files under `.koba/evidence/066/`; every hunk of `src/App.test.tsx` falls inside the two named tests |
| AC-4 | The checks pass | `.koba/verify.sh` passes |

## Decisions for a human

- None
