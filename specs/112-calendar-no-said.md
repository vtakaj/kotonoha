---
id: 112
title: The calendar shows no 言えた; the list of a day is every phrase practised on it
status: done                 # draft / approved / done (only a human can set approved)
work_item: work-items/112-calendar-no-said.md
irreversible: []
issues: [458]
human_check: [on a phone with the new build, the calendar shows 言えた nowhere, and the list of today has every phrase practised today]
---

## Purpose

#458, part of R-30 (#385): the states 「言えた／もうちょい／まだ」 are not shown, but the calendar still shows 言えた in four places: 「言えた N回」 in the panel of today, 「・言えた N個」 in the total of the month, 「この日に言えたフレーズはありません」 and 「・言えた N個」 in the panel of the chosen day. The list of a day also has only the phrases said on it. The owner asked to remove 言えた from the calendar.

## Scope

- In scope: `src/App.tsx`, `src/App.test.tsx`, `src/calendarMonth.ts`, `src/calendarMonth.test.ts`, `src/dashboard.ts`, `src/dashboard.test.ts`
- Out of scope: home, including the row 「今日言えた」 of spec 060; the buttons 「言えた／言えなかった」 of practice and its results, which R-30 keeps; the count of 言えた on the cards of フレーズ集; `src/storage/`; `docs/`; `e2e/`; every other file

## The change

The change is exactly what `work-items/112-calendar-no-said.patch` makes: apply it with `git apply work-items/112-calendar-no-said.patch` and change nothing else. It was made on top of specs 109, 110 and 111, and applies to main with or without the implementations of 110 and 111, which change other lines; if it does not apply, stop and write a record instead of changing it. In words:

1. **Today** (`src/App.tsx`, `src/dashboard.ts`): the panel 「今日」 shows only 「N 回練習」; the line 「言えた N回」 goes, and `Dashboard.today` has only `tries`.
2. **The month** (`src/App.tsx`, `src/calendarMonth.ts`): the total is 「今月 N回練習」 (or 「6月 N回練習」 for another month); `Month` has no `said`.
3. **The day** (`src/App.tsx`, `src/calendarMonth.ts`): `dayOf` gives every phrase with a try on the day, said or not, each once, the one practised last first. With none: 「この日に練習したフレーズはありません」. The total is 「練習 N回・Nフレーズ」.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/112-calendar-no-said.patch` succeeds on the branch |
| AC-2 | The calendar behaves as above | the tests listed below pass |
| AC-3 | The tests catch 言えた on the calendar, and a list of the said phrases only | (a) In the working tree, change ``${month.tries}回練習`}`` in `src/App.tsx` to ``${month.tries}回練習・言えた`}`` and run `npx jest src/App.test.tsx -t "the calendar shows what moved off home"`; (b) change `    last.set(a.phraseId, Math.max(` in `src/calendarMonth.ts` to `    if (a.result === 'ok') last.set(a.phraseId, Math.max(` and run `npx jest src/App.test.tsx -t "today is chosen when the calendar opens"`. Record in `.koba/evidence/112/` both Jest outputs, each of which must show that test failing; then undo both changes |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/112-calendar-no-said.md`, `work-items/112-calendar-no-said.md`, `work-items/112-calendar-no-said.patch`, and files under `.koba/evidence/112/` |
| AC-5 | The checks pass, with the same number of tests | `.koba/verify.sh` passes; the `Tests:` line of `npx jest` shows the same total as on `git merge-base origin/main HEAD` |

New tests: none.

Existing tests that change (16; four are renamed, given here by their new names):
  - `src/App.test.tsx` › "the dashboard": the texts of 「今日」 lose 「言えた N回」.
  - `src/App.test.tsx` › "the dashboard leaves out sets that are off": the same.
  - `src/App.test.tsx` › "the look of the dashboard": the check of the style of 「言えた 1回」 goes.
  - `src/App.test.tsx` › "home moves to the new day at midnight": the texts of 「今日」 lose 「言えた N回」.
  - `src/App.test.tsx` › "no card without the chunk set": the same.
  - `src/App.test.tsx` › "the footer and the calendar › the calendar shows what moved off home, in order, and only the days and the months can be pressed": the texts of 「今日」 lose 「言えた N回」, and no text of the calendar has 言えた.
  - `src/App.test.tsx` › "the footer and the calendar › the calendar has no gain line and no patterns when there are none": the texts of 「今日」 lose 「言えた N回」.
  - `src/App.test.tsx` › "the month view of the calendar › the month: its title, the weekdays, the days filled by tries, today framed, the key and the total": the total is 「今月 24回練習」.
  - `src/App.test.tsx` › "the month view of the calendar › ＜ and ＞ go through the months, from the month of the first try to this month": the totals lose 「・言えた N個」.
  - `src/App.test.tsx` › "the month view of the calendar › with no try at all, the month is this month and neither ＜ nor ＞ moves": the total and the empty day without 言えた.
  - `src/App.test.tsx` › "the month view of the calendar › today is chosen when the calendar opens, and its list shows the phrases practised, each once, the last practised first" (was "… shows the phrases said, each once, the last said first"): the list has p3, only missed, too, and the total is 「練習 5回・3フレーズ」.
  - `src/App.test.tsx` › "the month view of the calendar › pressing a day chooses it and shows its list; a day with nothing practised says so" (was "… a day with nothing said says so"): a day with only misses lists its phrase; a day with no try (7月11日) says 「この日に練習したフレーズはありません」.
  - `src/App.test.tsx` › "the month view of the calendar › the month and the day chosen follow the clock into a new month": the total is 「今月 0回練習」.
  - `src/calendarMonth.test.ts` › "the totals of a month: every try" (was "… every try, and each phrase said once"): the checks of `said` go, and `Month` has no key `said`.
  - `src/calendarMonth.test.ts` › "a day: its tries, and the phrases practised on it, said or not, each once, the last practised first" (was "a day: its tries, and the phrases said on it, each once, the last said first"): d, only missed, is in the list, first.
  - `src/dashboard.test.ts` › "today": `today` is `{ tries }` only.

(A prototype was made on the branch of spec 109 (`koba/109-notice-tests`) with the patches of specs 110 and 111 applied (748 tests): with the patch, `npx tsc --noEmit` and `npx oxlint --deny-warnings src` print no error and `npx jest` passes 748 tests. The two changes of AC-3 were made and each made its test fail. On the iOS simulator the calendar showed 「9 回練習」 in 今日, 「今月 9回練習」, and the list of today with the 9 phrases practised and 「練習 9回・9フレーズ」.)

## Decisions for a human

- **The list of a day is every phrase practised on it,** said or not, since a list of the said phrases is the state 言えた under another name.
- **The panel 今日 keeps only the tries.** The phrases of the day are in 「勉強時間と口に出したフレーズ」 below.
- **Home still has the row 「今日言えた」** (spec 060) and the cards of フレーズ集 still count 言えた. They are out of this spec; the owner asked about the calendar.
