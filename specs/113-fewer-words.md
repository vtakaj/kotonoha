---
id: 113
title: Home and the calendar lose their lines of explanation
status: done                 # draft / approved / done (only a human can set approved)
work_item: work-items/113-fewer-words.md
irreversible: []
issues: [462]
human_check: [on a phone with the new build, home and the calendar show none of the texts listed in #462]
---

## Purpose

#462: the owner asked to remove, from home and the calendar, the lines that explain rather than show. Home: 「今日の分は終わり」, 「出だしが言えたら、もう半分できてる！」, the Japanese of the example on 今日のひとこと目 (e.g. 「引き続き原因を探しています」), 「時間を記録する前の練習は、時間に入っていません」, 「日本語を見て、出だしをすぐ口に」 and 「英語の出だしから、自分の言葉で」. The calendar: the note 「時間を記録する前の練習は…数えています」, 「いちばん長く N日」 and 「今月 N回練習」.

## Scope

- In scope: `src/App.tsx`, `src/App.test.tsx`
- Out of scope: the end of practice, which keeps 「今日の分は終わり」 (`end-today`); the computations behind the removed texts (`todayAmount`, `streak.longest`, `timedSince`, `Study.untimed`), which stay with their own tests; `src/storage/`; `docs/`; `e2e/`; every other file

## The change

The change is exactly what `work-items/113-fewer-words.patch` makes, on top of specs 109 to 112: apply it with `git apply work-items/113-fewer-words.patch` and change nothing else. The patch applies only once the implementations of specs 110, 111 and 112 are merged into main; if it does not apply, stop and write a record instead of changing it. In words, all in `src/App.tsx`:

1. **Home**: the line of today's amount (`today-amount`) goes in both its forms, 「今日の分 あとN問」 and 「今日の分は終わり」; the amount still orders 練習する, and the button still says 「もう少し練習する」 when it is done (spec 108). On 今日のひとこと目, the cheer (`today-cheer`, both 「はじめまして。出だしだけで十分だよ」 and 「出だしが言えたら、もう半分できてる！」) and the Japanese of the example go; the date, the first words, the meaning and ▶ stay. 「3秒で言える？」 and 「続きを言う」 keep only their titles. この7日間 loses its note (`week-untimed`); 記録なし stays.
2. **The calendar**: 続けて keeps only 「N 日」; the total of the month (`month-total`) goes; 勉強時間と口に出したフレーズ loses its note (`study-untimed`); 記録なし stays.
3. The props, constants and styles used only by those texts go (`amountLeft`, `firstTime`, `UNTIMED_NOTE`, and the styles `amount`, `todayCheer`, `todayExample`, `challengeSub`, `note`, `monthTotal`).

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/113-fewer-words.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/113-fewer-words.patch` |
| AC-2 | Home and the calendar behave as above | the tests listed below pass |
| AC-3 | The tests catch a removed text that comes back | (a) In the working tree, put `<Text style={dash.small}>{`いちばん長く ${streak.longest}日`}</Text>` back as the last child of `dash-streak` in `src/App.tsx` and run `npx jest src/App.test.tsx -t "the look of the dashboard"`; (b) put `<Text testID="today-cheer" style={dash.todayFirst}>出だしが言えたら、もう半分できてる！</Text>` right after the `Text` of `today-first` and run `npx jest src/App.test.tsx -t "home opens with today's first words"`. Record in `.koba/evidence/113/` both Jest outputs, each of which must show a test failing; then undo both changes |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/113-fewer-words.md`, `work-items/113-fewer-words.md`, `work-items/113-fewer-words.patch`, and files under `.koba/evidence/113/` |
| AC-5 | The checks pass, with one test less | `.koba/verify.sh` passes; the `Tests:` line of `npx jest` shows the total on `git merge-base origin/main HEAD` minus 1 |

New tests: none.

Removed tests (1):
  - `src/App.test.tsx` › "the leaf cheers once something was said": the cheer it checks is gone; "home opens with today's first words" and "the card practises today's pattern" check that it is not shown.

Existing tests that change (27; seven are renamed, given here by their new names):
  - `src/App.test.tsx` › "the dashboard", "the dashboard leaves out sets that are off", "the footer and the calendar › the calendar shows what moved off home, in order, and only the days and the months can be pressed": the texts of 続けて lose 「いちばん長く N日」.
  - `src/App.test.tsx` › "the look of the dashboard": instead of the style of 「いちばん長く」, no text has it.
  - `src/App.test.tsx` › "home opens with today's first words": no Japanese of the example and no cheer on the card; the card is the first child of home.
  - `src/App.test.tsx` › "the card practises today's pattern": after practice there is no cheer.
  - `src/App.test.tsx` › "the look of today's card": no style of the cheer; the card has 4 texts, not 6.
  - `src/App.test.tsx` › "the row sits under today's card": with no card, the row is the first child of home.
  - `src/App.test.tsx` › "home has the 3-second challenge", "the look of the entry", "what can be tapped is raised, what is only shown is flat › home takes the sizes of the mock, so it fits on one screen of a 375 x 812 iPhone", "what can be tapped is raised, what is only shown is flat › nothing on home is removed": no line under 3秒で言える？ (and no style of the cheer).
  - `src/App.test.tsx` › "続きを言う › home has one card 続きを言う, right under 3秒で言える？, that opens ten English openings", "続きを言う › the look of the card: the shape of 3秒で言える？ in its own colour, ending in a ▶ mark, and one flat look": no line under 続きを言う.
  - `src/App.test.tsx` › "the month view of the calendar › the month: its title, the weekdays, the days filled by tries, today framed, the key and the total": no `month-total`, and it is not in the order of the panel.
  - `src/App.test.tsx` › "the month view of the calendar › ＜ and ＞ go through the months, from the month of the first try to this month", "the month view of the calendar › with no try at all, the month is this month and neither ＜ nor ＞ moves", "the month view of the calendar › the month and the day chosen follow the clock into a new month": the checks of the total go.
  - `src/App.test.tsx` › "study time (R-31) › home shows 記録なし, not 0分, when no try in the 7 days has a time, with no note on it (#462)" (was "… home says that practice from before the time was recorded has no time, and shows 記録なし, not 0分, when no try has one"): no note.
  - `src/App.test.tsx` › "study time (R-31) › home counts the time of the tries that have one, with no note for a try without time" (was "… and keeps the note while a try without time is in the 7 days"): no note.
  - `src/App.test.tsx` › "study time (R-31) › the calendar sums the chosen day, the month and its year, with no note on the time (#462)" (was "… and says from when the time is counted"): no note.
  - `src/App.test.tsx` › "study time (R-31) › the calendar shows 記録なし when no try has a time yet, with no note" (was "the calendar says the time is counted from now on when no try has a time yet"): no note.
  - `src/App.test.tsx` › "today's amount (R-33) › home has no line of today's amount (#462): while some is left, the button is 練習する with the count of the round" (was "… home says how many of today's amount are left in one line at the top, apart from この7日間: 3 due and 5 of 6 new, one tried today"): no line and no 「今日の分」 on home; the button is 「9問 練習する」.
  - `src/App.test.tsx` › "today's amount (R-33) › 練習する gives what is left of the amount first; when a round leaves some, home still says 練習する and the end says nothing; the next round finishes it" (was "… home counts them …"): the counts on home become the label of the button.
  - `src/App.test.tsx` › "today's amount (R-33) › when the amount is done, the button is もう少し練習する, and it practises as 練習する did" (was "… home says only 今日の分は終わり, …"): no 「今日の分」 on home.
  - `src/App.test.tsx` › "today's amount (R-33) › a set turned off is not in the amount": with the chunk set off and every phrase on tried this morning, the button is 「10問 もう少し練習する」; with the chunk set on, its three missed phrases make it 「10問 練習する」.
  - `src/App.test.tsx` › "today's amount (R-33) › the amount moves to the new day at local midnight": only the labels of the button are checked.

(A prototype was made on the branch of spec 109 with the patches of specs 110, 111 and 112 applied (748 tests): with the patch, `npx tsc --noEmit` and `npx oxlint --deny-warnings src` print no error and `npx jest` passes 747 tests. The two changes of AC-3 were made and each made a test fail. On the iOS simulator, home and the calendar showed none of the texts of #462.)

## Decisions for a human

- **The line of today's amount goes in both forms.** 「今日の分 あとN問」 without 「今日の分は終わり」 would be half a line; the end shows in the button, 「もう少し練習する」.
- **The cheer goes on the first day too** (「はじめまして。出だしだけで十分だよ」).
- **The end of practice keeps 「今日の分は終わり」;** #462 is about home and the calendar.
- **The computations stay.** `todayAmount` still orders practice; `streak.longest`, `timedSince` and `Study.untimed` are no longer shown but keep their tests, and can go in a later clean-up.
- **The row 「今日言えた」 on home stays;** it was not in the list.
