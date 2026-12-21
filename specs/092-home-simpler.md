---
id: 092
title: Home is simpler - no leaf on 今日のひとこと目 or on the last-said row, a bigger phrase, and 練習する says how many questions instead of two lines above it
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/092-home-simpler.md
irreversible: []
issues: [383]
human_check: [the owner checks on a 375 x 812 iPhone that home still fits on one screen down to the bar of the leaves panel, with a short and a long phrase of 今日のひとこと目 (for example 「I'm going to...」 and 「Do you have a recommendation for...」), that the phrase reads more easily at 36 and the last-said phrase at 20 is not cut more than before, that the head of the card and the last-said row look right without their leaf, that 「▶ 10問 練習する」 reads as one label on the button, and runs `npm run e2e:ios` after the merge, as the Maestro flows that find 「練習する」 may no longer match (a follow-up issue is opened for this when the implementation merges)]
---

## Purpose

Home carries more than it needs (#383). The leaf in the head of 今日のひとこと目 and the leaf of the last-said row (「今日言えた」) are decoration, while a leaf elsewhere means a state (言えた, もうちょい, まだ); they were placed for #253. The two lines above 練習する (spec 088, #341) say what it practises at the cost of two rows. The owner decided on #383: remove the two leaves and use the space to make the phrase bigger; remove the two lines and let the button itself say the number of questions, 「10問 練習する」; the order of 練習する is told only in the ？ sheet (葉の色の決まり, spec 087), which already has it.

## Scope

- In scope: `src/App.tsx`; `src/ui.tsx` (the `Button` gets an optional text before its label); `src/App.test.tsx`; `src/ui.test.tsx`; `src/lookHelpers.testutil.ts` (`expectButton` checks every text of the label)
- Out of scope: `src/LeafRules.tsx` (the sheet already gives the order, `leaf-rules-order`, and does not change), `src/practiceSelection.ts` (`PRACTICE_SIZE` and the order are read, not changed), `src/Leaf.tsx`, `src/lastSaid.ts`, `src/theme.ts`, `src/textStyles.ts`, `src/Practice.tsx`, `src/Challenge.tsx` and every other file under `src/`; the storage; `docs/`; `design/`; `e2e/`. Not in this spec: the leaves panel and its ？, the calendar, the other parts of home

## The changes

1. **No leaf on 今日のひとこと目.** The head of `today-card` holds 「今日のひとこと目」 and the date only (the `Leaf` of 28 goes; the head keeps gap 6). The phrase `today-first` becomes heavy 36 with line height 42, `text` (it was 28 with 32), the size of the first words in the 3-second challenge (`challenge-first`). It still wraps, with no `numberOfLines`.
2. **No leaf on the last-said row.** `last-said` holds the label and the phrase only (the `Leaf` of 24 goes). The label stays (「今日言えた」, 「昨日言えた」, 「N日前に言えた」: it says when, which the leaf did not). The phrase `last-said-target` becomes heavy 20 with line height 26 (it was 18 with 24), still one line, cut at the end; it also gains the 32 points of width of the leaf and its gap.
3. **No lines above 練習する.** `PracticeTarget` (`practice-target`, spec 088) and the bottom area that held it with the row (gap 4) are removed; `home-bottom` is again a child of the screen, right after the dashboard. Its styles `bottomArea`, `targetLine` and `targetNumber` go.
4. **The button says how many questions.** 練習する reads 「▶ {M}問 練習する」, M = `min(PRACTICE_SIZE, N)`, N the phrases on (10 today when 10 or more are on): the number of questions `selectPractice` gives, as the line of 088 said. `Button` of `src/ui.tsx` gets an optional `lead`: a text of its own between the icon and the label, in the look of the label (heavy 18 `text` for primary), in the same row (gap 6). Without `lead` a button is as before. The count is its own text so that 「練習する」 stays a text of its own (see Decisions). The button is shown exactly when it is today: on home, with at least one phrase on; with none on, there is no button and no count. The button is never disabled.
5. **The order only in the ？ sheet.** Home shows no order line; the sheet keeps 「「練習する」は、はじめてのフレーズ → 最後に言えなかったフレーズ → もうちょい → 言えた の順に10問を出します。…」 (`leaf-rules-order`) unchanged.
6. **Home still fits on one screen (spec 089).** Removed: the two lines (2 x 17) and their gap of 4, 38 points; the leaf of 28 in the head of the card (the head is now as high as its texts). Added: 10 points per line of today's phrase (1 line for 19 of the 32 patterns at 28, 2 or 3 lines at 36: +10 to +30) and 2 points on the last-said row. Home is 6 to 26 points shorter than before, plus what the head of the card loses.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | On home with 今日のひとこと目 and the last-said row, `today-card` and `last-said` hold no `leaf-mark` (hidden elements included); every `leaf-mark` under `dashboard` (hidden included) is inside `dash-leaves` or `dash-gain-row`; 「今日のひとこと目」, `today-date`, `last-said-label` 「今日言えた」 and `last-said-target` are there | `src/App.test.tsx`, describe "home is simpler": "on home, the leaves are only in the leaves panel: none on 今日のひとこと目 or on the last-said row" |
| AC-2 | `today-first` is heavy 36, line height 42, `text`, with no `numberOfLines`; `last-said-target` is heavy 20, line height 26, `text`, one line; `last-said-label` stays body 13 / 17 `textSoft`; every text is themed | same describe: "today's phrase is heavy 36 with line height 42, and the last-said phrase heavy 20 with line height 26 on one line" |
| AC-3 | No `practice-target`, no text with 「オンのフレーズ集」 or 「→」 on home; `home-bottom` is a child of the root (padding top 80) right after `dashboard`, with one child; the button is named 「10問 練習する」 (`PRACTICE_SIZE`), its texts are 「10問」 then 「練習する」, both heavy 18 `text`, after `icon-play`; `expectButton('10問 練習する', 'primary')` passes | same describe: "there are no lines above 練習する; the button says how many questions, in the look of its label" |
| AC-4 | With three phrases on, the button reads 「3問」, and the button is enabled, and pressing it gives three different phrases and then the end of practice 「3フレーズ、口に出した！」 | same describe: "the count is the questions 練習する gives: PRACTICE_SIZE at most, fewer when fewer phrases are on" |
| AC-5 | With no phrase on there is no 練習する, no text 「{n}問」, and `home-bottom` has no child; with phrases on, 「10問」 is on home and not on the calendar | same describe: "with no phrase on there is no button and no count; the count is not shown on the calendar" |
| AC-6 | On home no text holds 「の順」; after pressing ？, `leaf-rules-order` holds the order line of the sheet, the only text with 「の順」 | same describe: "the order of 練習する is told only in the ？ sheet" |
| AC-7 | `Button` with `lead`: the lead is a text of its own between the icon and the label in the same row, with the style of the label, and the button's name is 「10問 練習する」; without an icon, the lead and the label share a row with gap 6; a button with no lead has one text | `src/ui.test.tsx`, describe "a lead before the label": "a lead is a text of its own between the icon and the label, in the look of the label"; "without an icon, the lead and the label are in one row; with no lead, nothing is added" |
| AC-8 | The existing tests listed below change only as described there; every other existing test passes unchanged | The verifier reads `git diff -U0 origin/main...HEAD -- ':(glob)src/**/*.test.ts*' src/lookHelpers.testutil.ts` and checks that every changed hunk lies in a test named in the list below, in `expectButton`, or in a new describe at the end of `src/App.test.tsx` or `src/ui.test.tsx` |
| AC-9 | The lines of 088 are gone from the app | `git grep -n "practice-target\|オンのフレーズ集\|PracticeTarget\|bottomArea\|targetLine\|targetNumber" -- src/App.tsx` prints nothing |
| AC-10 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/092-home-simpler.md`, `work-items/092-home-simpler.md`, and files under `.koba/evidence/092/` |
| AC-11 | The checks pass | `.koba/verify.sh` passes |

Existing tests that change (only the values below; nothing else they check changes):

- `src/App.test.tsx`:
  - "練習する in the middle, フレーズを足す as a + button": the button's name 「練習する」 → 「1問 練習する」 (in `expectButton` and in both `getByRole`)
  - "buttons of the top, registration and paste screens": `expectButton('練習する', 'primary')` → `expectButton('1問 練習する', 'primary')`
  - "the footer and the calendar" › "練習する is full width, with no book beside it": the name 「練習する」 → 「1問 練習する」 (both `getByRole`)
  - "the look of today's card": `today-first` 28 / 32 → 36 / 42; the check of a head leaf of 28 becomes a check of no leaf in the card
  - "the look of the row": `last-said-target` 18 / 24 → 20 / 26; the checks of the decorative leaf of 24 and its fill become a check of no leaf in the row
  - "what 練習する practises": the helpers of the lines (`ORDER_LINE`, `target`, `countLine`, `orderLine`, `targetTexts`, `countTexts`) are removed; three tests are removed, as what they check is gone: "above 練習する, two soft centred lines say how many phrases are on, how many questions, and the order", "the count is the phrases on, and the questions are PRACTICE_SIZE at most" (now AC-3 and AC-4), "the lines are only with 練習する: not with no phrase on, on the calendar, in practice or in the 3-second challenge" (now AC-5); "what 練習する practises › the order line follows the selection of 練習する" loses its one check of the order line and keeps its check of the order of the questions (the test of the same name in "the leaf criteria and the rules sheet" does not change)
  - "what can be tapped is raised, what is only shown is flat" › "home takes the sizes of the mock, so it fits on one screen of a 375 x 812 iPhone": the leaf of 28 in the card and the leaf of 24 in the row are no longer checked; `today-first` 36 / 42; `last-said-target` 20 / 26
  - "what can be tapped is raised, what is only shown is flat" › "nothing on home is removed": `#practice-target-count` and `#practice-target-order` leave the list, and the check of the order line goes
- `src/lookHelpers.testutil.ts`: `expectButton` finds the label as the texts inside the button (joined with a space, they are the name) instead of one text equal to the name, and checks the colour of each. Every existing caller has a one-text label, for which this is the same check

`e2e/` (out of scope, not run by the gate): eight flows find 「練習する」, ten times: `attempts`, `default-set`, `hint`, `listen`, `look` (three times), `paste`, `practice`, and `register` (`assertNotVisible`). 「練習する」 stays a text of its own, but on iOS the button is one accessibility element whose label is likely 「10問 練習する」 (not verified), so a `tapOn: '練習する'` or `assertVisible: '練習する'` that matches the whole text may fail, and `register` could pass for the wrong reason. Nothing else removed here (the lines of 088, the two leaves) is used by a flow. A follow-up should run `npm run e2e:ios` and, if needed, match 「.*練習する」.

(A prototype was tried on origin/main before writing this spec: all 577 tests pass (572 there; 8 new, 3 removed), and typecheck and lint pass. With `src/App.tsx` and `src/ui.tsx` of origin/main, the 8 new tests and 6 of the changed ones fail; "nothing on home is removed" and "the order line follows the selection of 練習する" pass there, as they now check less. The widths of today's phrase were measured from the advance widths of M PLUS Rounded 1c ExtraBold in the bubble of a 375-point iPhone (263 points of text): of the 32 patterns, at 28 19 take one line, 12 two and 1 three; at 36, 7, 24 and 1.)

## Decisions for a human

- Today's phrase becomes 36 / 42, the size of the same first words in the 3-second challenge, not a new size. With the longest pattern 「Do you have a recommendation for...」 (three lines at 28 and at 36) home grows by 30 points there, under the 38 that the lines of 088 freed; 34 would make no line count better (8, 23, 1) and 40 would risk four lines.
- The last-said phrase goes from 18 to 20 (its size before spec 089), with 2 points more height; the leaf's width goes to the phrase, so a long phrase is cut later. Keeping 18 is a one-line change.
- 「今日言えた」 keeps its label: only the leaf is decoration; the label says when (今日, 昨日, N日前).
- The count is a text of its own before 「練習する」 (`lead` of `Button`), not one label 「10問 練習する」. They look the same (both heavy 18, gap 6), but with one label 54 existing tests (measured in the prototype) that find the button by the text 「練習する」 would change; with two texts, 6 change.
- The count is 「{M}問」 with M the questions given, `min(PRACTICE_SIZE, N)`: 「10問」 with 10 or more phrases on, 「3問」 with three. With none on, the button is not shown (as today), so 「0問」 never appears; the button is never disabled.
- The count is the number of phrases asked first; a phrase missed is asked again (up to three showings, `MAX_SHOWINGS` of `src/Practice.tsx`), so a practice of 「10問」 can show more than 10 cards. The line of 088 said 「M 問」 in the same way.
- The bottom area of 088 (gap 4) goes with the lines, so `home-bottom` is again a direct child of the screen, as before 088.
- The ？ sheet already gives the order and says 「10問」 as a fixed text; it is not changed.
