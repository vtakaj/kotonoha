---
id: 108
title: Today's amount, at most 20 due and 5 new phrases; home and the end of practice tell when it is done, and 練習する becomes もう少し練習する
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/108-today-amount.md
irreversible: []
issues: [391]
human_check: [the owner, on a phone, sees 「今日の分 あと N 問」 on home, practises until it reads 「今日の分は終わり」 and the button 「もう少し練習する」, and the next day sees a new amount]
---

## Purpose

#391, R-33: the owner decided that each day has an amount to practise: the phrases that are due, at most 20 (the rest moves to the next day), and new phrases, at most 5. When it is done, the end of practice says so and the button on home becomes 「もう少し練習する」; practice goes on as before. Home shows 「今日の分 あと N 問」 only while it is not done, and then only 「今日の分は終わり」.

## Scope

- In scope: `src/practiceSelection.ts`, `src/practiceSelection.test.ts`, `src/App.tsx`, `src/App.test.tsx`, `src/Practice.tsx`, `src/Practice.test.tsx`
- Out of scope: the database and what is saved; the 3-second challenge, 続きを言う and 場面で言う; `docs/`; `e2e/`; every other file

## The change

The change is exactly what `work-items/108-today-amount.patch` makes, on top of specs 105, 106 and 107: apply it with `git apply work-items/108-today-amount.patch` and change nothing else. The patch applies only once the implementations of specs 105 and 107 are merged into main; if it does not apply, stop and write a record instead of changing it. In words:

1. **The amount** (`src/practiceSelection.ts`): `todayAmount(phrases, attempts, now)` gives `{ phrases, left }`. It is worked out only from the tries saved before local midnight of today, so it is the same all day and does not grow while practising; the tries of today only mark phrases done. Due is groups 1 to 3 of `rank` (spec 083): last try missed, turning, or turned and due by `isDue`; a turned phrase not yet due is not in it. At most `TODAY_DUE_MAX` (20) due and `TODAY_NEW_MAX` (5) never-tried phrases, in the order of `selectPractice` (new first, then due); the due phrases over 20 come the next day, first, since they are older. A phrase is done with any try saved today, 言えた or 言えなかった. With nothing due and nothing new, the amount is done from the start. Only phrases of sets that are on count.
2. **練習する** (`src/practiceSelection.ts`, `src/App.tsx`): `selectPractice` takes an optional fourth argument `first`; the phrases of the amount not yet done come first in the round, in the order of spec 083, and the round is filled up to 10 in the order of spec 083 as before. Without the argument it is as before; when the amount is done, `first` is empty, so 「もう少し練習する」 practises as 練習する did.
3. **Home** (`src/App.tsx`): one flat line `today-amount` at the top of the dashboard, above 今日のひとこと目, apart from 「この7日間」: 「今日の分 あとN問」 while some are left, only 「今日の分は終わり」 when done. No line and no button with no phrase on. The button reads 「もう少し練習する」 when done, 「練習する」 before.
4. **The end of practice** (`src/Practice.tsx`): 「今日の分は終わり」 (`end-today`) under the counts and above 「練習したフレーズ」, when at least one result of the round was saved and no phrase of the amount is left.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/108-today-amount.patch` succeeds on the branch |
| AC-2 | Nothing new is saved and no dependency is added | `git diff origin/main...HEAD -- src/storage package.json package-lock.json` prints nothing |
| AC-3 | The behaviour above holds | the new tests listed below pass |
| AC-4 | The tests catch the caps | In the working tree, (a) change `export const TODAY_DUE_MAX = 20;` in `src/practiceSelection.ts` to `= 21;` and run `npx jest src/practiceSelection.test.ts -t "R-33"`; (b) undo it, change `export const TODAY_NEW_MAX = 5;` to `= 6;` and run `npx jest src/practiceSelection.test.ts src/App.test.tsx -t "R-33"`. Record in `.koba/evidence/108/` both Jest outputs: (a) must show "today's amount (R-33) › the due phrases over 20 come the next day, before those that became due later" failing, and (b) must show "today's amount (R-33) › home says how many of today's amount are left in one line at the top, apart from この7日間: 3 due and 5 of 6 new, one tried today" failing (both check what is chosen, not only the constants). Then undo the change |
| AC-5 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/108-today-amount.md`, `work-items/108-today-amount.md`, `work-items/108-today-amount.patch`, and files under `.koba/evidence/108/` |
| AC-6 | The checks pass, with 14 more tests | `.koba/verify.sh` passes; the `Tests:` line of `npx jest` shows the total on `git merge-base origin/main HEAD` plus 14 |

New tests (14):
  - `src/App.test.tsx` › "today's amount (R-33) › home says how many of today's amount are left in one line at the top, apart from この7日間: 3 due and 5 of 6 new, one tried today"
  - `src/App.test.tsx` › "today's amount (R-33) › 練習する gives what is left of the amount first; when a round leaves some, home counts them and the end says nothing; the next round finishes it"
  - `src/App.test.tsx` › "today's amount (R-33) › when the amount is done, home says only 今日の分は終わり, and もう少し練習する practises as 練習する did"
  - `src/App.test.tsx` › "today's amount (R-33) › home with no phrase on has no line of the amount and no button"
  - `src/App.test.tsx` › "today's amount (R-33) › a set turned off is not in the amount"
  - `src/App.test.tsx` › "today's amount (R-33) › the amount moves to the new day at local midnight"
  - `src/Practice.test.tsx` › "today's amount on the end screen (R-33) › the end says 今日の分は終わり when the saved results leave none of the amount, right under the counts"
  - `src/Practice.test.tsx` › "today's amount on the end screen (R-33) › no 今日の分は終わり while a phrase of the amount is left, without the amount, or when nothing was saved"
  - `src/practiceSelection.test.ts` › "today's amount (R-33) › at most 20 phrases due and at most 5 new, in the order of 練習する: the new first, then the due"
  - `src/practiceSelection.test.ts` › "today's amount (R-33) › due is missed, turning, and turned and due; a turned phrase not due is not in it"
  - `src/practiceSelection.test.ts` › "today's amount (R-33) › a phrase is done with any try today, 言えた or not, and the amount does not change or grow while practising"
  - `src/practiceSelection.test.ts` › "today's amount (R-33) › the due phrases over 20 come the next day, before those that became due later"
  - `src/practiceSelection.test.ts` › "today's amount (R-33) › the day ends at local midnight: 23:59 is still today, 0:00 is the next day with a new amount"
  - `src/practiceSelection.test.ts` › "today's amount (R-33) › 練習する puts the phrases left of the amount first and fills the round in the order of spec 083"

Existing tests that change (6, each by one or two lines; none is renamed and none checks less):
  - `src/App.test.tsx` › "what was missed comes first next time": after practising every phrase today, the button is 「もう少し練習する」
  - `src/App.test.tsx` › "the list shows the new count after practice": the same
  - `src/App.test.tsx` › "a phrase that could not be said has no count of 言えた": the same
  - `src/App.test.tsx` › "the system back on Android › back at the end of practice shows the list": the same
  - `src/App.test.tsx` › "home opens with today's first words": `today-card` is the second child of the dashboard, after the line of the amount
  - `src/App.test.tsx` › "the row sits under today's card": `last-said` is second for the same reason

(A prototype was made before writing this spec on a local base of main with the patches of specs 105, 106 and 107: `npx tsc --noEmit` and `npx oxlint --deny-warnings src` print no error and `npx jest` passes 732 tests, 718 + 14. On the iOS simulator, home showed 「今日の分 あと1問」 at the top; after one card of 練習する it read 「今日の分は終わり」 and the button 「10問 もう少し練習する」.)

## Decisions for a human

- **The amount is computed from the tries before today,** not stored when the day is first seen: no new record, and the same on every screen and after a restart. It changes in the day only when phrases are added or deleted or a set is turned on or off.
- **Due includes a phrase last missed and a turning one,** as 練習する already favours them (spec 083); `isDue` alone would bring them back only every few days.
- **練習する fills the round to 10 after the amount,** so more than 5 new phrases can be tried in a day; showing only the amount until it is done would make rounds shorter than 10.
- **The line of the amount is at the top of home,** above 今日のひとこと目; just above the button or at the end would break what other tests check of the layout.
- **The end screen says 「今日の分は終わり」 also in a round of もう少し練習する;** saying it only in the round that finished it is the other choice.
- **The text has no spaces around the number** (「今日の分 あと7問」), as 「10問」 is written.
- **A round that crosses midnight is judged at its end with the new day's amount.** This follows from the code and is not tested; the change of the amount at midnight on home is tested.
