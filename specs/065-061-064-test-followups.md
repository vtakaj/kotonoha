---
id: 065
title: The tests of specs 061 and 064 catch a seconds label, a 1 ms timer, a missing minHeight, a swap of scenes and a row that is not a ScrollView
status: done                 # draft / approved / done (only a human can set approved)
work_item: work-items/065-061-064-test-followups.md
irreversible: []
issues: [271, 274]
human_check: []
---

## Purpose

The test follow-ups of specs 061 (#271) and 064 (#274) are closed: five checks that pass too easily are made strict. The fourth point of #271 (the stale `.koba/evidence/061/run.md`) is out of scope: it is a past run's record and is left for the owner.

## Scope

- In scope: `src/Challenge.test.tsx`, `src/App.test.tsx`, `src/scenes.test.ts`
- Out of scope: any file that is not a test; other tests; evidence of past runs

## The changes

1. **Seconds label** (`src/Challenge.test.tsx`, "the bar drains in three seconds"). The regex `/\d+(\.\d+)?\s*(秒|s)\b/` becomes `/\d+(\.\d+)?\s*(秒|s\b)/`, so a label like 「3秒」 is caught. The text `3秒で、出だしを言ってみよう` stays excluded as it is now.
2. **Timers after やめる** (`src/Challenge.test.tsx`, helper `expectNoTimerLeft`). `jest.advanceTimersByTime(1)` becomes `jest.advanceTimersByTime(0)`, with a comment that it runs only the 0 ms timers React Native queues, so a timer of 1 ms or more left after やめる is counted. (Checked before writing this spec: without any advance the count is 6, all 0 ms timers; with `advanceTimersByTime(0)` the test passes.)
3. **minHeight of the entry** (`src/App.test.tsx`, "the look of the entry"). `Number(styleOf(challengeEntry()).minHeight ?? 44)` becomes `Number(styleOf(challengeEntry()).minHeight)`, so a missing `minHeight` fails (`NaN >= 44` is false).
4. **Every scene's list** (`src/scenes.test.ts`, "every pattern has one scene"). The line `expect(SCENES[3].chunkIds).toEqual([...])` becomes one `expect(SCENES.map((s) => s.chunkIds)).toEqual([...])` with the five lists written out in the order of `src/scenes.ts` on main:
   - meeting: `couldnt-make-it-to`, `walk-you-through`, `wrap-up-and-move-on`, `let-me-confirm`, `what-do-you-mean-by`, `check-and-get-back`, `say-again`
   - progress: `about-to`, `still-working-on`, `figuring-out-how-to`, `planning-to`, `still-looking-for`, `be-out`, `keep-doing`, `nothing-has-changed-on`, `havent-yet`, `once-we-know`, `waiting-for`
   - thoughts: `depends-on`, `hard-part-is`, `ideally`, `wondering-if`, `looks-like-theres`, `turned-out-to-be`
   - chat: `came-across`, `recently-ive-been`, `looking-forward-to`, `feel-like`
   - travel: `takes-about`, `first-time`, `recommendation-for`, `more-slowly`
   The other lines of the test stay.
5. **The row is a ScrollView** (`src/App.test.tsx`, "the look of the scenes"). Before `expect(up?.props.horizontal).toBe(true)`, add `expect(up?.type === ScrollView || up?.type === 'RCTScrollView').toBe(true)` (the same test as the helper near line 813 uses; `ScrollView` is already imported). The loop that finds `up` and the other asserts stay.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | The regex catches 「n秒」 | "the bar drains in three seconds" uses `/\d+(\.\d+)?\s*(秒|s\b)/`; the old form `(秒|s)\b` is gone from `src/Challenge.test.tsx` |
| AC-2 | Only 0 ms timers are run before the count | `expectNoTimerLeft` contains `jest.advanceTimersByTime(0)` and no `advanceTimersByTime(1)` |
| AC-3 | No default for minHeight | `grep -n "minHeight ?? 44" src/App.test.tsx` prints nothing; "the look of the entry" asserts `Number(styleOf(challengeEntry()).minHeight)` `>= 44` |
| AC-4 | All five lists are compared | "every pattern has one scene" contains `expect(SCENES.map((s) => s.chunkIds)).toEqual(` with the five lists of change 4; `SCENES[3].chunkIds` is gone |
| AC-5 | The ancestor is a ScrollView | "the look of the scenes" asserts `up?.type === ScrollView \|\| up?.type === 'RCTScrollView'` and still asserts `horizontal` and `not.toBe(row)` |
| AC-6 | Only the named tests change | `git diff --name-only origin/main...HEAD` prints only the three test files, `specs/065-061-064-test-followups.md`, `work-items/065-061-064-test-followups.md`, and files under `.koba/evidence/065/`; every hunk in the test files falls inside the tests or helper named in changes 1–5 |
| AC-7 | The checks pass | `.koba/verify.sh` passes |

## Decisions for a human

- None
