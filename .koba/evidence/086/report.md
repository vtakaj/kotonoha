# Evidence: spec 086 the calendar shows a month, and a pressed day shows the phrases said on it

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-20T21:20:49Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | A month is one number (year × 12 + month) | `src/calendarMonth.test.ts` "a month is one number…" | met | Exact values, including Dec 2026 → Jan 2027; passed on re-run |
| AC-2 | Weeks start on Monday, with blanks for other months | "the weeks of a month start on Monday…" | met | Exact row contents and row counts (5, 4, 6) for July 2026, February 2027 and November 2026; passed |
| AC-3 | Tries fall on local days; one today; days after today are future | "the days of a month…" | met | Tries at 0:00 and 23:59 on 7/3 (2), 23:59 on 6/30 (7/1 shows 0), 0:00 on 8/1 (7/31 shows 0); today `[15]`; future 16–31; passed |
| AC-4 | Month totals; past month has no today or future | "the totals of a month…" | met | July 6/2, June 2/2, July 2025 1/1; June has no today or future day; passed |
| AC-5 | First month is the month of the first try, or this month | "the first month is…" | met | Covers the empty case, an unordered list, and a try in the year before; passed |
| AC-6 | A day's tries and its said phrases, in order, each once | "a day: …" | met | Tries 7; list `['a','c','b']`; c (said then missed) in, d (only missed) and e out; passed |
| AC-7 | The month panel: look, title, total, weekdays, days, fills, today, future days, key | `src/App.test.tsx` "the month: its title, the weekdays, the days filled by tries, today framed, the key and the total" | met (see Weak tests) | Each style asserted; the total asserted is 「今月 24回練習・言えた 3個」, not the criterion's 「22回…2個」: the seed includes an off-set chunk phrase on 7/12 that AC-11 needs, and 24/3 follows the counting rule of spec item 1 |
| AC-8 | ＜ and ＞: role, label, size, icons, disabled state, June view, presses | "＜ and ＞ go through the months…" | met | Passed |
| AC-9 | With no tries: both disabled, 0/0 total, empty-list text | "with no try at all…" | met | Passed |
| AC-10 | Today chosen on open: badge, frame, list position, look, order, totals | "today is chosen when the calendar opens…" | met | Passed |
| AC-11 | A press chooses one day; empty-day text; off-set phrase shown; past-month day; reset on leaving | "pressing a day chooses it…" | met | Passed |
| AC-12 | At midnight the month and chosen day follow the clock | "the month and the day chosen follow the clock…" | met | Fake timers (`advanceTimersByTime`); 2026年8月, 今月 0回, 8月1日 chosen, ＜ enabled, ＞ disabled; passed |
| AC-13 | Panel order including `#day-said`; only `month-back`, `month-on`, `dash-day` are buttons | Renamed test "the calendar shows what moved off home, in order, and only the days and the months can be pressed" | met | Passed under its new name |
| AC-14 | No `SCENES.splice`/`SCENES.push`; `./scenes` mocked | `git grep`; the 型の練習 chip test | met | `git grep` printed nothing; `jest.mock('./scenes')` with a `mockNoScenes` getter reset in `afterEach`; chip test passed |
| AC-15 | Only the listed existing tests change | Diff of `src/App.test.tsx` | met | Every hunk outside the new describe is in one of the 8 listed tests, the removed `SCENES` import, the `jest.mock('./scenes')` block or the `afterEach` reset |
| AC-16 | The new tests fail without the change | Scratch copy with `src/App.tsx` and `src/dashboard.ts` from main and no `calendarMonth.ts` | met | All 6 tests of the new describe failed; `calendarMonth.test.ts` could not find `./calendarMonth` |
| AC-17 | Only the files in Scope change | `git diff --name-only main...HEAD`; `src/dashboard.ts` diff | met | Only the 5 Scope files; `src/dashboard.ts` gains exactly two `export`s |
| AC-18 | `.koba/verify.sh` passes | `verify.log`, `result.json`, re-run | met | Lint, type check, 544/544 tests; `ok: true`; re-run rc=0 |

## Files touched

- Added: `src/calendarMonth.ts`, `src/calendarMonth.test.ts`
- Changed: `src/App.tsx`, `src/App.test.tsx`, `src/dashboard.ts`
- Changes not in the spec: no (the `grid` and `cell` style changes follow from the spec's own changes: weekdays above the days, blanks with no border)
- Changes to tests or verification settings: no weakening. `.koba/verify.sh`, `.koba/config.json`, lint, type-check and Jest settings are unchanged. Of the existing tests that changed, "the dashboard reads aloud" now also checks that future days have no role, and the renamed AC-13 test replaces "no buttons" with an exact list of the buttons

## Screenshots

None (E2E is off the gate; no criterion asks for a screenshot).

## Verifier's findings

- AC-7 figure: the test asserts 「今月 24回練習・言えた 3個」, not 「今月 22回練習・言えた 2個」 as the criterion is written. The spec does not define the seed; the seed has an off-set chunk phrase (2 tries, 1 said) that AC-11 needs. The behaviour matches spec item 1, so the verifier judged it a wording mismatch in the spec, not a defect
- AC-10: "today is chosen when the calendar opens…" works out the positions of `#dash-gain-row` and `#dash-patterns` but never asserts them (the AC-13 test checks the full order)
- AC-13: the seed's today is 1 July, so the test sees exactly one `dash-day` button; that several past days are buttons is covered by the month describe, which presses several past days
- Cosmetic: the future-day number size is written `fontSize: 11 + 2` instead of `13`
- Conditional instructions in the spec: none. The precondition (spec 085, PR #361, merged first) holds: merge commit 71c9969 is on main
- No conflict with the project's testing rules: no E2E or screenshot asked for; midnight checked with fake timers; every changed existing test is named in the spec; `e2e/*.yaml` does not refer to `dash-weeks` or `dash-day`

## Things for a human to check

- From `human_check`, on a device: the month and its key fit the screen; the days are easy to hit (44 high, about 38 wide on a 375-point screen); the chosen-day badge is easy to see on every fill and on today's accent frame; ＜ and ＞ read well; a busy day's list reads as the phrases said, not as the tries
- AC-7: whether 「今月 24回練習・言えた 3個」 asserted in the test (instead of the criterion's 22/2) is acceptable

## Follow-ups

- AC-7 in `specs/086-calendar-month.md` gives 「今月 22回練習・言えた 2個」, but the seed in `src/App.test.tsx` (describe "the month view of the calendar") gives and asserts 「今月 24回練習・言えた 3個」. Bring the spec text in line with the seed.
- In `src/App.test.tsx`, "today is chosen when the calendar opens…" works out the positions of `#dash-gain-row` and `#dash-patterns` but never asserts them. Assert the full order or remove those two ids.
