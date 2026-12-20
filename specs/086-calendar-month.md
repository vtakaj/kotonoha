---
id: 086
title: The calendar shows a month, and a day pressed shows the phrases said on it
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/086-calendar-month.md
irreversible: []
issues: [343, 362]
human_check: [the owner checks on a device that the month fits the screen with its key, that the days are easy to hit (44 high, a seventh of the panel wide), that the chosen day is easy to see on every fill and on today's frame, that ＜ and ＞ read well, and that the list of a busy day (dozens of tries) reads as the phrases said and not as the tries]
---

## Purpose

The owner asked on #344 (2026-12-20) for a calendar as in a running app: a month, with the days practised marked by how much, a press on a day showing what was said that day (the phrases said, not the dozens of tries), and the month's totals (今月○回練習・言えた○個). Decision #7 keeps today's tries and the streak on the calendar. This spec replaces the four weeks of spec 085 with that month. It applies after the implementation of spec 085 (PR #361; the spec itself was PR #360) is merged. It also fixes the follow-up #362.

## Scope

- In scope: `src/App.tsx`, `src/dashboard.ts` (exports only), `src/calendarMonth.ts` (new); `src/App.test.tsx`, `src/calendarMonth.test.ts` (new)
- Out of scope: every other file under `src/`; the storage; `docs/`; `design/`; `e2e/`. Not in this spec: the look of `dash-today`, `dash-streak`, the gain row and `dash-patterns` (089 changes it); the `days` of `dashboardOf`, which nothing shows any more but which stays as it is

## The changes

1. **Counting (`src/calendarMonth.ts`).** Days are local calendar days, as in `src/dashboard.ts`, whose `dateKey` and `dayNumber` are exported and reused. `monthIndex(d)` is a month as one number (year × 12 + month from 0). `monthOf({ attempts, index, now })` gives the year, the month (from 1), the weeks (rows of seven, Monday first, `null` for the days of other months; each day with its date, number, tries, `today` and `future`), the month's tries (every try of the month) and the month's 言えた個: **the number of distinct phrases with at least one 言えた (ok) in that month**. `firstMonthOf(attempts, now)` is the month of the first try, or this month when there is none. `dayOf({ attempts, phrases, date })` gives the day's tries and the phrases said on it (at least one ok that day), each once, the one last said first; the day's 言えた個 is the length of that list. The tries count every set, on or off, as `dash-today` does; the list takes the phrases from all phrases, on or off.
2. **The month panel (`dash-month`, replacing `dash-weeks`).** In today's panel look (`card`, 3-point `line` border, radius 24). In this order:
   - a head row: `month-back` (role button, label 「前の月」, 44 × 44, the `back` icon at 22), the title `month-title` 「YYYY年M月」 (role header, heavy 16, centred, `flex: 1`), `month-on` (role button, label 「次の月」, 44 × 44, the `chevron` icon at 22). ＜ is disabled in the month of the first try (or this month, with no try); ＞ is disabled in this month. Disabled: `accessibilityState.disabled`, the icon in `leafOff`; enabled: the icon in `text`.
   - the total `month-total`: 「今月 N回練習・言えた N個」 for this month, 「M月 N回練習・言えた N個」 for another month (soft 14, centred).
   - the weekdays 月〜日 (soft 11, centred, `flex: 1`, as today), now above the days.
   - the days, in rows of seven (row `flexDirection: 'row'`, gap 5; rows gap 5). Each day of the month is a cell `dash-day` of `flex: 1`, height 44, radius 8, with its number (heavy 13). A day up to today is a `Pressable` with role button, the label 「M月D日 N回」 and `accessibilityState.selected`; its fill is `dayFill` (0 `card` with a 1.5-point `leafOff` border; 1〜4 `leafPale`, 5〜9 `leafTurning`, 10〜 `leafTurned`, with a 1.5-point `line` border); today has a 3-point `accent` border. A day to come has its number only (soft 13), no fill, no border, no role and no label. The days of other months are blank cells `month-blank` (no fill, no border, nothing in them). Only the rows the month needs are drawn (4 to 6).
   - the key `month-key`: 「0回」「1〜4回」「5〜9回」「10回〜」「今日」, each after a 12 × 12 swatch `month-key-swatch` (radius 3, 1.5-point border; the four fills and borders of the days, and for 今日 a 2.5-point `accent` border), labels soft 11; as in frame 3 of `design/home-nav.html`.
3. **The day chosen.** The chosen day's number sits in a round badge `day-chosen` (26 × 26, radius 13, `line` fill) and is written in `card`. When the calendar opens, today is chosen. A press on a day chooses it. ＜ or ＞ to another month chooses no day; back to this month chooses today again. Today keeps its `accent` frame when it is not chosen. While nothing is chosen by a press, the month and the day follow `now` (spec 057), so at midnight of the last day the calendar shows the new month with its first day chosen. Leaving the calendar (ホーム, or フレーズ集 over it) forgets the month and the day.
4. **The list of the day (`day-said`).** Right under the month panel, in the panel look with gap 8: the title `day-title` 「M月D日」 (heavy 16); then each phrase said that day once (`day-phrase`), the last said first, its target (heavy 16) over its native (soft 13); or, when none was said, 「この日に言えたフレーズはありません」 (soft 14); then `day-total` 「練習 N回・言えた N個」 (soft 13). Not shown when no day is chosen.
5. **The rest of the calendar.** `dash-today`, `dash-streak`, the gain row and `dash-patterns` stay as they are; the order is `dash-today` / `dash-streak`, `dash-month`, `day-said`, `dash-gain-row`, `dash-patterns`, then the footer. The buttons of the calendar are `month-back`, `month-on` and the days up to today.
6. **#362.** The test "the 型の練習 chip counts the patterns on, and is not there without them" gets the state with no scene chips from a module mock of `./scenes` (a getter that gives `[]` while `mockNoScenes` is set, reset in `afterEach`) instead of `splice` on the exported `SCENES`. A seed cannot give it: every chunk of the chunk set is in a scene (spec 064).

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | `monthIndex` is year × 12 + month and goes on across the year | `src/calendarMonth.test.ts`: "a month is one number, one more for the month after, across the year too" |
| AC-2 | The weeks start on Monday with `null` for other months: July 2026 (two blanks, 31 days, two blanks, 5 rows), February 2027 (4 full rows), November 2026 (six blanks, 6 rows) | same file: "the weeks of a month start on Monday, with blanks for the days of other months" |
| AC-3 | A day's tries count local days (0:00 and 23:59 of the day in; 23:59 of the day before and 0:00 of the next month out); exactly one day is today; the days after it are `future` | same file: "the days of a month: tries, today and the days to come" |
| AC-4 | The month's tries count every try of the month; its 言えた個 counts each phrase with an ok in the month once; another month or year counts only its own; a past month has no today or future | same file: "the totals of a month: every try, and each phrase said once" |
| AC-5 | The first month is that of the first try, or this month with none | same file: "the first month is that of the first try, or this month" |
| AC-6 | A day's tries count every try of it; its list has each phrase with an ok that day once, the last said first, a phrase said then missed included, a phrase missed only or not given left out | same file: "a day: its tries, and the phrases said on it, each once, the last said first" |
| AC-7 | The month panel: the panel look; 「2026年7月」 heavy 16; 「今月 22回練習・言えた 2個」 soft 14; the weekdays 月〜日 before the days; 31 days with 2 blanks before and 2 after; blanks with no fill, border or content; days `flex: 1`, height 44, radius 8, border 1.5, filled 0 `card`/`leafOff`, 1〜4 `leafPale`, 5〜9 `leafTurning`, 10〜 `leafTurned` (edge `line`); today a 3-point `accent` border; the number heavy 13; 16 days to come with no fill, no border, no role, the number soft 13; the key 0回 / 1〜4回 / 5〜9回 / 10回〜 / 今日 with its swatches (12 × 12, radius 3, border 1.5; 今日 2.5 `accent`), labels soft 11; every text themed | `src/App.test.tsx`, describe "the month view of the calendar": "the month: its title, the weekdays, the days filled by tries, today framed, the key and the total" |
| AC-8 | ＜ and ＞ are buttons labelled 前の月 / 次の月, 44 × 44; ＞ is disabled (icon `leafOff`) in this month; ＜ goes to 「2026年6月」 with 「6月 2回練習・言えた 1個」, 30 days all past, no day chosen and no list; ＜ is disabled in the month of the first try and a press does nothing; ＞ comes back to this month with today chosen | same describe: "＜ and ＞ go through the months, from the month of the first try to this month" |
| AC-9 | With no try at all, both are disabled, the total is 「今月 0回練習・言えた 0個」, and today's list says there is nothing | same describe: "with no try at all, the month is this month and neither ＜ nor ＞ moves" |
| AC-10 | Today is chosen when the calendar opens (`selected`, the badge 26 × 26, radius 13, `line`, its number in `card`; today keeps its 3-point `accent` frame while chosen); the list `day-said` is after `dash-month` and before the footer, in the panel look; 「7月15日」 heavy 16; the phrases said once each, last said first, target heavy 16 over native soft 13; 「練習 5回・言えた 2個」 soft 13 | same describe: "today is chosen when the calendar opens, and its list shows the phrases said, each once, the last said first" |
| AC-11 | A press chooses a day (one badge only) and shows its list; today keeps its frame; a day with nothing said shows 「この日に言えたフレーズはありません」 (soft 14) and 「練習 6回・言えた 0個」; a day of a past month can be chosen; ホーム and カレンダー again, and フレーズ集 then its back arrow, show this month with today chosen; a phrase of a set that is off, said that day, is in the list | same describe: "pressing a day chooses it and shows its list; a day with nothing said says so" |
| AC-12 | At midnight of 31 July the calendar moves to 「2026年8月」, 今月 0回, with 8月1日 chosen and ＜ enabled | same describe: "the month and the day chosen follow the clock into a new month" |
| AC-13 | The calendar keeps 今日, 続けて, the gain row and the patterns as spec 085 has them, in order around the month; its buttons are only ＜, ＞ and the days up to today | same file: "the calendar shows what moved off home, in order, and only the days and the months can be pressed" (renamed, see below) |
| AC-14 | The 型の練習 chip test gets no scene chips without changing `SCENES`: `src/App.test.tsx` has no `SCENES.splice` and no `SCENES.push`, and mocks `./scenes` | `git grep -n -E 'SCENES\.(splice\|push)' -- src/App.test.tsx` prints nothing; "the 型の練習 chip counts the patterns on, and is not there without them" passes |
| AC-15 | Existing tests change only as listed below; every other existing test is unchanged and passes | `git diff -U0 origin/main...HEAD -- src/App.test.tsx`: outside the new describe, only the tests listed below, the import of `SCENES` (removed), and the new `jest.mock('./scenes')` with `mockNoScenes` and its reset in `afterEach` change |
| AC-16 | The new tests fail without the change | with `src/App.tsx` and `src/dashboard.ts` of origin/main and no `src/calendarMonth.ts`, the 6 tests of the new describe fail and `src/calendarMonth.test.ts` does not run |
| AC-17 | Nothing else changes; in `src/dashboard.ts` only `export` is added before `dateKey` and `dayNumber` | `git diff -U0 origin/main...HEAD -- src/dashboard.ts` shows only those two lines; `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/086-calendar-month.md`, `work-items/086-calendar-month.md`, and files under `.koba/evidence/086/` |
| AC-18 | The checks pass | `.koba/verify.sh` passes |

The existing tests that change (`src/App.test.tsx`), all because the four weeks became a month (no helper changes; `dayCells` and `todayCellLabel` stay as they are):

- "the dashboard": reads the title 「2026年7月」 and 31 days instead of the weekdays of `dash-weeks` and 28 days.
- "the dashboard leaves out sets that are off": reads 7月1日 in July, then presses ＜ for 6月29日 and 6月30日.
- "the look of the dashboard": `dash-weeks` becomes `dash-month`; the cells are read in July (today framed, 30 days to come with no fill or border) and in June after ＜ (height 44, radius 8 instead of 26 and 6); the row gaps are read from a `month-blank`; 今日 and 続けて are found inside `dash-today` and `dash-streak`, as the key also says 今日.
- "the dashboard reads aloud": the labels are read for July (7月1日 12回, then 30 days with no label) and for June after ＜.
- "the calendar shows what moved off home, in order, and nothing on it can be pressed" is renamed "…, and only the days and the months can be pressed": `#dash-weeks` becomes `#dash-month`, the 28 days become the title and 31 days, and the buttons are `month-back`, `month-on` and `dash-day` instead of none.
- "the calendar has no gain line and no patterns when there are none": `dash-weeks` becomes `dash-month`.
- "home keeps the ways into practice and the leaves, and loses what moved to the calendar": its check that `dash-weeks` is not on home becomes `dash-month` and `day-said`.
- "the 型の練習 chip counts the patterns on, and is not there without them": `mockNoScenes` instead of `SCENES.splice` (#362).

(A prototype on the branch of spec 085 was tried before writing this spec: all 544 tests pass (532 on that branch, 12 new), and typecheck and lint pass; the 6 new tests of the describe and `src/calendarMonth.test.ts` fail with `src/App.tsx` and `src/dashboard.ts` of that branch.)

## Decisions for a human

- 言えた個 of a month is the number of distinct phrases said (at least one ok) in it, so a phrase said on ten days counts once; 練習 N回 counts every try. Should it instead count the phrases said per day, summed?
- The days carry their number (heavy 13) and the chosen day is shown by a dark round badge behind the number, so that it is seen on every fill and on today's frame. A border or a raised look would clash with today's `accent` frame.
- The weekdays move above the days (they were under the four weeks), as a month calendar usually has them.
- The cells are 44 high; their width is a seventh of the panel (about 38 points on a 375-point screen), so a day is 44 high but under 44 wide.
- ＞ is disabled in this month rather than hidden, so the title does not move. A month before that of the first try cannot be reached.
- In another month no day is chosen and the list is not shown until a day is pressed; back in this month, today is chosen again. Leaving the calendar forgets the month and the day.
- The list shows phrases of sets that are off too (they were said that day), and counts their tries, as `dash-today` does.
- The key has 今日 as fifth item, as in frame 3 of the mock.
- `dashboardOf` still works out the 28 `days` of the four weeks, though nothing shows them now; removing them would change `src/dashboard.test.ts` and is left for later.
