---
id: 085
title: Home gets a footer with ホーム, カレンダー and フレーズ集, and what looks back moves to a calendar screen
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/085-footer-and-calendar.md
irreversible: []
issues: [340, 343]
human_check: [the owner checks on a device that the footer sits at the foot of home and of the calendar above the home indicator, that each tab is easy to hit, that the tab shown has the yellow pill, that 練習する is full width, that the 型の練習 chip is first in 場面からえらぶ and starts 型の練習, that the calendar shows 今日・続けて・the four weeks・今週 +N・the patterns, and that the Android back on the calendar goes to home]
---

## Purpose

Home has become two screens long and does not say what can be tapped (#340, #343). The owner decided on #344 (decisions #1, #2, #4 with ★3, #7, #9): a footer with three tabs, ホーム / カレンダー / フレーズ集; the book button moves to the footer and 練習する becomes full width; today's tries, the streak, the four weeks, 今週 +N and the patterns said move to a calendar screen; 型の練習 moves into the scene row, keeping the words 「型の練習」. This is the first step of the redesign; the look of the panels stays as it is.

## Scope

- In scope: `src/App.tsx`, `src/Icon.tsx`; `src/App.test.tsx`, `src/Icon.test.tsx`
- Out of scope: `src/Practice.tsx`, `src/Challenge.tsx`, `src/PhraseSets.tsx`, `src/SetContents.tsx`, `src/Settings.tsx`, `src/dashboard.ts` and every other file under `src/`; the storage; `docs/`; `design/`; `e2e/` (no flow names `sets-button` or フレーズ集). Not in this spec: the criteria lines and the ？ sheet (087), the target text above 練習する (088), the raised and flat looks and the ▶ on 3秒で言える？ (089), the month view of the calendar (086)

## The changes

1. **Icons.** `Icon` gets `home` (a house) and `calendar`, line icons on the 24 × 24 view box with the paths of `design/home-nav.html` (frame 1), in one `G` with stroke 2, round caps and joins, no fill. The calendar's rounded rect (x 4, y 5.5, 16 × 15, rx 2.5) is written as a path, as every other icon is.
2. **The footer (`TabBar` in `App.tsx`, testID `tabbar`, role `tabbar`).** Three tabs in this order, each a `Pressable` with role `tab`, its label as `accessibilityLabel`, `accessibilityState.selected`, `flex: 1` and `minHeight: 44`: ホーム (`tab-home`, icon `home`), カレンダー (`tab-calendar`, icon `calendar`), フレーズ集 (`tab-sets`, icon `book`). Each has a pill (`<id>-pill`, 56 × 30, radius 15) holding the icon at 22, and the label under it at 12. The tab shown: the pill filled with `sticker1` and a 2-point `line` border, the icon `text`, the label heavy in `text`. The others: no fill or border, the icon and label `textSoft` (body). The bar: `card` background, a 2-point `line` top border, the full width of the screen (`marginHorizontal: -24`), padding 4 / 12 / 18. As in the mock (`.tabbar`, `.tab`, `.pill`).
3. **Where the footer shows.** At the foot of home, under 練習する, and of the calendar. Not while practising, not in the 3-second challenge, and not on the screens opened over home (settings, phrase sets and the screens under them), which keep their back arrow.
4. **The tabs.** ホーム shows home; カレンダー shows the calendar. フレーズ集 opens the phrase sets as the book button does today (`setsMessage` cleared, `setsOpen`); it is never the tab shown. The back arrow and the Android back on the phrase sets go back to the tab they were opened from.
5. **Home.** The book button (`sets-button`) is removed; 練習する takes the whole row (`flex: 1`, no fixed width) and is shown as today only when some phrase is on. Home keeps 今日のひとこと目, the last-said row, 3秒で言える？, 場面からえらぶ, the leaves panel (言えた / もうちょい / まだ with 復習する) and 練習する. It loses `dash-today`, `dash-streak`, `dash-weeks`, `dash-gain` (今週 +N under 言えた) and `dash-patterns` with its 型の練習 button. The gear stays at the top right (#344 decision #3).
6. **The 型の練習 chip.** The scene row gets a first chip, before the scenes, testID `scene-patterns`, role button, label `すべての型を練習する`, with the text 「型の練習」 (as the scene names) over 「すべて N」 (as the scene counts), N the number of patterns whose phrases are on; the look of a scene chip with a `card` background. A press does what the old 型の練習 button did (`startPatternPractice`). It shows only when that button showed (some chunk phrase on and `patterns.total > 0`); the scene row shows when there is a scene chip or this chip.
7. **The calendar screen (testID `calendar`).** A title 「カレンダー」 (role header, heavy 22, centred in a 44-point row), no back arrow and no gear, then, display only and in this order, as they are today: `dash-today` (今日 N回練習 / 言えた N回), `dash-streak` (続けて N日 / いちばん長く N日), `dash-weeks` (the four-week grid, unchanged), a row `dash-gain-row` (a turned leaf, 「言えた」, and `dash-gain` 「今週 +N」 in `leafTurned`, in a panel; shown only when N > 0, as today), and `dash-patterns` (N / M の型が言えた and its bar, without the button; shown when 型の練習 would show). Then the footer. The figures are counted against the same `now` as home, so the calendar moves to the new day as home did (spec 057).
8. **The Android back.** On the calendar it shows home; on home it is still left to the system.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | The house and calendar icons have the paths of the mock, stroke 2, round, no fill, drawn with `G` and `Path` only (no `Rect`) | `src/Icon.test.tsx`: "the home icon of the footer", "the calendar icon of the footer" |
| AC-2 | Home has the footer under 練習する: three tabs in order with role tab, labels, icons at 22, hit area ≥ 44; ホーム selected with the filled pill (56 × 30, radius 15, `sticker1`, 2-point `line` border); the others with no fill or border and their icon and label `textSoft`; labels at 12; the bar with a `card` background, a 2-point `line` top border, `marginHorizontal: -24` and padding 4 / 12 / 18 | `src/App.test.tsx`, describe "the footer and the calendar": "the footer has ホーム, カレンダー and フレーズ集, with ホーム shown" |
| AC-3 | Home keeps today's card, last-said, the challenge, the scenes, the leaves with 復習する, 練習する and the gear; it has none of `dash-today`, `dash-streak`, `dash-weeks`, `dash-gain`, `dash-patterns`, `dash-day`; 今週 +N is not under 言えた | same describe: "home keeps the ways into practice and the leaves, and loses what moved to the calendar" |
| AC-4 | 練習する is full width and alone in its row, with no margin under its row; with no phrase on, the row keeps its 56-point height; there is no `sets-button` | same describe: "練習する is full width, with no book beside it" |
| AC-5 | カレンダー shows the calendar: title カレンダー (role header, heavy 22, in a row of 44 points, centred), no back arrow, no gear, the footer with カレンダー selected; ホーム brings home back | same describe: "the カレンダー tab opens the calendar, and ホーム brings home back" |
| AC-6 | The calendar shows 今日, 続けて, the 28 days, 言えた 今週 +N and N / M の型が言えた (M the chunk set's pattern total, 32 on main today) in that order, with the figures of today's home; the gain row has a turned leaf, 「言えた」 and 「今週 +N」 in `leafTurned`; it has no button and no leaves panel | same describe: "the calendar shows what moved off home, in order, and nothing on it can be pressed" |
| AC-7 | With no gain this week and no chunk set, the calendar has no gain row and no patterns panel | same describe: "the calendar has no gain line and no patterns when there are none" |
| AC-8 | The 型の練習 chip is first in the scene row, reads 型の練習 / すべて M (the pattern total, 32 on main today), has role button, the label `すべての型を練習する`, the scene chip look with a `card` background, and starts 型の練習 | same describe: "the 型の練習 chip comes first in the scenes, and starts pattern practice" |
| AC-9 | The chip counts the patterns on (すべて 6 with 6 chunks), and is not there with the chunk set off or missing; with chunk phrases on but no scene chip, the scene row shows with the 型の練習 chip alone | same describe: "the 型の練習 chip counts the patterns on, and is not there without them" |
| AC-10 | No footer in the 3-second challenge, in practice, on the settings, on the phrase sets, or on a set's contents opened from them | same describe: "the footer is not shown in practice, in the 3-second challenge, or on the screens opened over home" |
| AC-11 | フレーズ集 opens the phrase sets from the calendar too; their back arrow and the Android back come back to the calendar | same describe: "フレーズ集 opens the phrase sets from the calendar too, and its back arrow comes back to the calendar" |
| AC-12 | The Android back on the calendar shows home; on home it is not handled | same describe: "the Android back on the calendar goes to home, and on home is left to the system" |
| AC-13 | Existing tests change only in how they reach what moved (listed below); every other existing test is unchanged and passes | `git diff -U0 origin/main...HEAD -- src/App.test.tsx`: outside the new describe, only the tests listed below and the helpers `openSet`, `openSets`, `expectBookButton`, `sceneChipIds`, `openCalendar`, `openHome` change |
| AC-14 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/085-footer-and-calendar.md`, `work-items/085-footer-and-calendar.md`, and files under `.koba/evidence/085/` |
| AC-15 | The checks pass | `.koba/verify.sh` passes |

The existing tests that change (`src/App.test.tsx`), all because the book became a tab or a panel moved to the calendar:

- Presses of `sets-button` become presses of `tab-sets`: the helpers `openSet` and `openSets`, and "練習する in the middle, フレーズを足す as a + button", "the + button with no phrase", "back from the phrase sets", "the book opens the phrase sets", "a phrase of a set that is off is not shown". "the registration screen" and `expectHome` of "the system back on Android" look for `tab-sets` instead of `sets-button`.
- `expectBookButton` (used by "フレーズを足す is always on the top screen", "練習する in the middle, …", "buttons of the top, registration and paste screens") checks the フレーズ集 tab (role tab, label, book at 22) instead of the round 56-point button.
- "練習する in the middle, …": 練習する is `flex: 1` instead of width 200, and the row no longer holds the book. "the book opens the phrase sets": the book is found by role tab, at 22, with no 56-point size.
- "pattern practice starts from the home screen" and "型の練習 in the patterns panel": 型の練習 is found in the chip `scene-patterns` instead of as a secondary button; the patterns count is read on the calendar.
- "the dashboard", "the dashboard leaves out sets that are off", "the look of the dashboard", "the look of the dashboard with nothing in it", "the dashboard reads aloud", "the dashboard looks themed", "home moves to the new day at midnight", "home moves to the new day when the app comes back", "no card without the chunk set", "the challenge saves nothing": they press カレンダー (helpers `openCalendar`, `openHome`) before reading `dash-today`, `dash-streak`, `dash-weeks`, `dash-day`, `dash-gain` or `dash-patterns`; the leaves panel no longer holds 今週 +N; "the look of the dashboard" no longer checks the 型の練習 button in the patterns panel.
- `sceneChipIds` (used by "home has the scenes", "only scenes with phrases on") leaves out `#scene-patterns`, so they still list the scene chips only.

(A prototype on main was tried before writing this spec: all 532 tests pass (519 on main, 13 new), and typecheck and lint pass; the 11 new tests of the describe fail with `src/App.tsx` of main.)

## Decisions for a human

- フレーズ集 is a tab that opens the phrase sets over the tab shown, with their back arrow and no footer (the smallest change from the book button). Should the phrase sets instead be a real tab, with the footer and no back arrow?
- The chip reads 「型の練習」 over 「すべて 32」, in white, so that it is found by its words (★3); the mock had 「すべての型 32」. Another wording (「型の練習 すべて」 on one line) is a one-line change.
- On the calendar 今週 +N is a row of its own, after the four weeks and before the patterns, as in the mock, in today's panel look; the flat look comes with 089.
- The calendar title is heavy 22 as in the mock, not the 20 of the screens with a back arrow.
- `docs/decisions/008-home-dashboard-and-phrase-sets.md` (#10) still says 型の練習 sits in the patterns panel; it is left as it is in this spec.
- The empty gap of 練習する when no phrase is on stays (56 points), and the 24-point margin under it is dropped, as the footer is now under it.
