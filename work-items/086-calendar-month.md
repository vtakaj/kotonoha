# Work item 086: The calendar shows a month, and a day shows the phrases said on it

## Request

#343 and the owner's comments on #344 (2026-12-20), after looking at the calendar of a running app: the calendar is a month, with a mark on the days practised (shaded by how many tries); a press on a day shows under it a list of that day, centred on the phrases said (言えたフレーズ), not on every try, as a day can have dozens; and the month's totals (今月○回練習・言えた○個). Decision #7: today's tries and the streak are on the calendar. Spec 085 moved the four weeks to the calendar as they were and left the month view to this spec. Follow-up #362 of spec 085: the 型の練習 chip test must not change the exported `SCENES`.

## Decisions

1. The four weeks become a month with ＜ / ＞, from the month of the first try to this month; the fill bands (0 / 1〜4 / 5〜9 / 10〜), the Monday-first weekdays and today's frame stay; the key of frame 3 of `design/home-nav.html` is added.
2. 言えた個 is the number of distinct phrases with at least one ok in the month (or the day); 練習 N回 counts every try (assistant's definition, open to the owner).
3. Each day up to today is a button of 44 high; today is chosen when the calendar opens; the list under the month shows the phrases said that day, each once, the last said first, with 練習 N回・言えた N個 under them.
4. The counting is in a new `src/calendarMonth.ts`, with unit tests; `dateKey` and `dayNumber` of `src/dashboard.ts` are exported for it.
5. `dash-today`, `dash-streak`, the gain row and `dash-patterns` stay as they are; 089 changes their look.
6. #362 is fixed with a module mock of `./scenes` in `src/App.test.tsx`; a seed cannot give chunk phrases with no scene, as every chunk is in one.
