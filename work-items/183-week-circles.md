# Work item 183: この7日間の成長 — circles for the days

## Request

#730, plan row 183 and the owner's mock: the panel この7日間 on home becomes 「この7日間の成長」, with a circle for each day in place of the bars of R-31 (spec 147). No XP, no points, no streak pressure; a day not practised is not shown as a failure.

## Decisions

1. The spec is written as approved (the owner approves every spec of this kind). `issues` is []: #730 stays open (Refs #730). Follow-up #758 is another behaviour and is not covered.
2. One behaviour: the title and the circles. The words of the figures (学習時間, 練習したフレーズ数), the one-row layout of the mock and 「もっと見る」 are left for later; they touch the tests of specs 134, 139 and 144 and the calendar.
3. The circles are the last 7 days of R-31 (today at the right), under their weekdays, not Monday to Sunday as in the mock: the title and the figures are of the last 7 days, and a Monday-to-Sunday row would show days not yet come as open rings. Assistant's choice; a question for the owner.
4. A day with a try is practised (any result, with or without a time). Practised: filled `leafTurned`; not practised: an open ring of `leafOff`; today: ringed in `accent`. Palette colours only, nothing inside a circle, no shadow (spec 093). VoiceOver reads the row as one sentence (「この7日間は木曜、土曜、今日の3日練習しました」, or 「この7日間の練習はこれからです」).
5. 今週○日 stays beside the title (R-31) and the line of spec 182 (「N場面で使えました」) stays at the end of the panel.
6. One pure module, `src/weekCircles.ts`, with its own test file; `eachOfLastSevenDays` of spec 147 is reused unchanged.
7. Tests: 6 added (3 pure, 3 in `src/App.test.tsx`), 2 removed (the two tests of the bars, replaced by the new ones), 1 group renamed, 8 changed in place (the new title and weekdays in the texts of the panel). The tests go from 1028 to 1032.
8. The patch is made on main with spec 182 merged. If it no longer applies, it is made again and not merged by hand.

Refs #730.
