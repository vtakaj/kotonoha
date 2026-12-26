---
id: 147
title: この7日間 grows — a small bar for each of the last 7 days, as high as the day's study time, over the totals that stay; and a quiet 「今週○日」 beside the title, counted from Monday and not shown at 0
status: done                  # draft / approved / done (only a human can set approved)
work_item: work-items/147-week-grows.md
irreversible: []
issues: [608]
human_check: [on the iOS simulator (an iPhone of 6.1", 390 x 844, for example iPhone 14) with the chunk set on and some practice on a few days of the last week, the owner (1) at the standard text size opens home and sees in この7日間, under the title, seven small bars (the oldest left, today right) whose heights follow the study time of each day, a thin line on a day with no practice, and under them 勉強時間 and 口に出したフレーズ as before; beside the title a small soft 「今週○日」 with the number of days practised since Monday; all above the tab bar; (2) with VoiceOver on, moves through この7日間 and hears the title, 「今週○日」 and the two figures, and nothing for the bars; (3) at accessibility-extra-extra-extra-large scrolls home and sees 「今週○日」 whole beside or under the title and no larger than it, and the bars at the same height; then sets the text size back to large; (4) says whether what Decisions for a human leaves to the owner is acceptable (the look of the bars, 「今週○日」 hidden at 0, the place of 「今週○日」)]
---

## Purpose

#608 (the owner's decisions after a review with three votes): この7日間 becomes a display that grows, with the study time and the phrases said, and the streak is shown weakly as 「今週○日」. A user sees the week fill up day by day, and how many days they practised this week, with nothing that says a run was broken.

This is the second of the specs of #608 (146 hero, 147 この7日間 and 今週○日, 148 the colours, 149 the haptics and the celebration). The colours are the tokens of the palette; 148 changes their values.

Refs #608.

## Before this spec

Spec 146 (merged). The patch is made on main 18af467. Spec 148 changes the values of the palette in `src/theme.ts`; this patch uses only tokens of the palette and adds no colour value, so the two apply together, in either order.

## Scope

- In scope: `src/App.tsx`, `src/studyTime.ts`, `src/App.test.tsx`, `src/studyTime.test.ts`
- Out of scope: every other file. 続けて ○日 on the calendar (stays as it is); the calendar and its study panel; the figures of この7日間 (勉強時間 and 口に出したフレーズ, their words, sizes and labels); the hero and the tiles of home (spec 146); the palette and `src/theme.ts` (spec 148); haptics, the celebration and milestones such as 今週5日 (spec 149); `src/dashboard.ts`; `e2e/`, `docs/`, `design/`. No new dependency

## The change

The change is exactly what `work-items/147-week-grows.patch` makes: apply it with `git apply work-items/147-week-grows.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **`src/studyTime.ts`**: `eachOfLastSevenDays(attempts, now)` gives the study (`Study`) of each of the last 7 local days, the oldest first and today last; summed, they are `lastSevenDays`. `daysThisWeek(attempts, now)` gives the number of local days with a try from Monday of this week up to today.
2. **`src/App.tsx`, the bars**: in `dash-week`, between the title and the figures, a row `week-bars` (28 high, the bars at its bottom, a gap of 6) holds seven bars `week-bar-0` to `week-bar-6`, each in an equal share of the width, with round ends (`PILL`). The day with the most study time is 28 high; another day with time is as high as its share of that, at least 4; a day with tries but no time (saved before R-31) is 4; these bars are `palette.leafTurned`. A day with no try is a line 2 high in `palette.leafOff`. The row is hidden from VoiceOver (`accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`); the figures under it keep their labels.
3. **`src/App.tsx`, 「今週○日」**: the title この7日間 is in a row that wraps, `week-head`; when `daysThisWeek` is 1 or more, `week-days` 「今週<n>日」 follows the title (soft, 13, line height 20, capped at `MAX_FONT_SCALE`). At 0 nothing is shown. No red, no words of a broken run.
4. **Tests**: see the lists below.

New tests (6):

In the new group "この7日間 grows: a bar a day and a quiet 今週○日 (spec 147)" inside "study time (R-31)" of `src/App.test.tsx`:

- "この7日間 shows 7 bars between its title and its figures, the oldest left and today right, as high as the study time of each day; a day with no try is a thin line (spec 147)"
- "the bars are hidden from VoiceOver; the figures keep their labels, and 今週○日 is read as it is written (spec 147)"
- "今週○日 sits beside the title of この7日間, small and soft, counts the days with a try from Monday to today, and is not shown at 0 (spec 147)"
- "今週○日 stops at MAX_FONT_SCALE as the title of この7日間 does, and the calendar keeps 続けて ○日 (spec 147)"

In "study time (R-31)" of `src/studyTime.test.ts`:

- "the bars of home: the study of each of the last 7 days, the oldest first and today last (spec 147)"
- "今週○日 counts the local days with a try from Monday to today, each once (spec 147)"

Renamed existing tests: none.

Changed existing tests (6; names kept), all in `src/App.test.tsx`:

- "the footer and the calendar › home keeps the ways into practice, has no leaves and no 復習する, and loses what moved to the calendar" (it looked for no 今週 at all on home; it now looks for no 「今週 +N」, the gain it was written against)
- "study time (R-31) › home shows the last 7 days in the place of the old leaves panel: the time, cut at 60 seconds a card, and the phrases, each once" (the texts of この7日間 now hold 「今週1日」)
- "study time (R-31) › home shows 記録なし, not 0分, when no try in the 7 days has a time, with no note on it (#462)" (「今週2日」)
- "study time (R-31) › home counts the time of the tries that have one, with no note for a try without time" (「今週2日」)
- "study time (R-31) › a mark in practice saves the time from the card being shown to the mark, and home counts it" (「今週1日」)
- "text that keeps its place at large text sizes (spec 139) › on home, the app name, the title, date and first words of 今日のひとこと目, 練習する, the names of the tiles, この7日間 and the tab names stop at MAX_FONT_SCALE, and so do the heading and the chips of the scenes on 型をえらぶ (spec 139)" (the capped texts of この7日間 now hold 「今週2日」)

Removed existing tests: none.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/147-week-grows.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/147-week-grows.patch` (`5b4f9ced5d12a725cd3687736a27efaf4462ad3c` when this spec was written) |
| AC-2 | The new tests pass | `npx jest -t "spec 147" > .koba/evidence/147/ac2-full.txt 2>&1` exits 0, then `grep -e '● .*›' -e 'Tests:' .koba/evidence/147/ac2-full.txt > .koba/evidence/147/ac2.txt`; its `Tests:` line shows 6 passed and no `●` line |
| AC-3 | The new tests fail without the change, and the evidence names them | Save copies with `mkdir -p .bak/s147`, `command cp -f src/App.tsx .bak/s147/App.tsx.orig` and `command cp -f src/studyTime.ts .bak/s147/studyTime.ts.orig`; set `B="$(git merge-base origin/main HEAD)"` and run `git show "$B":src/App.tsx > src/App.tsx` and `git show "$B":src/studyTime.ts > src/studyTime.ts`, then `npx jest -t "spec 147" > .koba/evidence/147/ac3-full.txt 2>&1` and `grep -e '● .*›' -e 'Tests:' .koba/evidence/147/ac3-full.txt > .koba/evidence/147/ac3.txt`. It must show 6 tests failed and none passed, and name each of the 6 new tests of the lists above on a line of its own. Then put the copies back with `command cp -f .bak/s147/App.tsx.orig src/App.tsx` and `command cp -f .bak/s147/studyTime.ts.orig src/studyTime.ts`; `git diff "$B" -- src` piped to `git patch-id --stable` must print the id of AC-1 again; append that line to `ac3.txt`. Then remove the copies with `command rm .bak/s147/*.orig && rmdir .bak/s147 .bak`; `git status --short -- . ':!.koba'` must print nothing (after the evidence is committed); `.bak/` is never committed |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/147-week-grows.md`, `work-items/147-week-grows.md`, `work-items/147-week-grows.patch`, and files under `.koba/evidence/147/` |
| AC-5 | The checks pass | `.koba/verify.sh` passes, and its `Tests:` line counts 6 tests more than the same run on `origin/main` (899 against 893 on main 18af467 when this spec was written: 6 added, 6 changed as listed above, none renamed or removed) |

(A prototype was made on main 18af467: lint, the type check and `npx jest` pass, 899 tests against 893; with `src/App.tsx` and `src/studyTime.ts` put back to main, the 6 "(spec 147)" tests fail. Home was not looked at on the simulator: that is the human check.)

## Decisions for a human

- **The growing display is 7 small bars** (#608 offered bars, dots or figures only), one a day, the oldest left and today right, their height by the day's study time; the totals 勉強時間 and 口に出したフレーズ stay as they are (assistant's choice).
- **The heights are relative to the best day of the 7**: the day with the most time is the full 28 points, the others by their share, at least 4 when there is any try. A fixed scale (for example 10 minutes = full) would show small days as nearly nothing; the relative scale always shows a shape. A day with tries saved before R-31 (no time) is the low bar of 4. A day with no try is a thin grey line, so the seven places are always seen (assistant's choice).
- **The colours of the bars** are `palette.leafTurned` (a day with practice) and `palette.leafOff` (none), tokens of the palette; spec 148 sets their values. No new colour.
- **The bars are decorative for VoiceOver**: they are hidden, and the figures keep their labels (「この7日間、勉強時間 ○分」 and 「この7日間、口に出したフレーズ ○フレーズ」). The per-day values are not read out (assistant's choice).
- **「今週○日」 counts the local days with any try from Monday of this week to today** (the week of `dashboardOf`, which starts on Monday at 0:00). A day counts with one try, whether said or not, as 続けて does.
- **At 0 days nothing is shown** (not 「今週0日」): quieter, and on a Monday before practice nothing reads as a loss (assistant's choice; 「今週0日」 is one condition).
- **「今週○日」 is beside the title**, small and soft (13, `type.soft`), in a row that wraps, so at large sizes it moves under the title whole. No red and no words of a broken run.
- **続けて ○日 on the calendar stays** as it is.
- **The sums per day are in `src/studyTime.ts`**, next to `lastSevenDays` and `cardMs`, not in `src/dashboard.ts` (the cut at 60 seconds a card lives there).
- **Docs** (not changed here; for the owner's docs pull request): `docs/requirements.md` and `docs/requirements.ja.md`, row R-31 (home shows the last 7 days also as a bar a day, and 「今週○日」 from Monday) and the paragraph on the decisions of 2026-12-22 (home shows the study time and the phrases of the last 7 days); a line for #608 under "Later changes" of `docs/decisions/011-redesign-practice-first.md` and its `.ja.md`.
- **What jest can and cannot show.** jest lays nothing out: the tests check the heights, colours, order, styles, caps and labels. Whether the bars read as growth and 「今週○日」 is quiet enough is seen only on a device: the human check.
