# Work item 147: この7日間 grows, and a quiet 今週○日

## Request

Do the second part of #608 (the owner's decisions after a review with three votes): この7日間 becomes a display that grows, with the study time and the phrases said, and the streak is shown weakly as 「今週○日」. The owner left the details to the assistant (#608: bars, the week from Monday, nothing at 0, 続けて ○日 kept). The hero and the tiles (146), the colours (148) and the haptics and celebration (149) are other specs.

## Decisions

1. The patch is made on main 18af467 (spec 146 merged).
2. Seven bars, one a day, the oldest left and today right, in a row 28 high between the title and the figures of この7日間; the totals stay (assistant's choice).
3. The heights are relative to the day with the most study time (28), at least 4 for a day with a try (also with no time); a day with no try is a line 2 high. Colours `palette.leafTurned` and `palette.leafOff`; no new colour value (spec 148 sets the values).
4. The bars are hidden from VoiceOver; the figures keep their labels.
5. 「今週<n>日」 counts the local days with a try from Monday to today; it follows the title in a row that wraps, soft and 13, capped at `MAX_FONT_SCALE`; at 0 nothing is shown (assistant's choice).
6. 続けて ○日 on the calendar stays.
7. The sums per day and the days of this week are in `src/studyTime.ts` (`eachOfLastSevenDays`, `daysThisWeek`), next to `lastSevenDays`.
8. 6 tests are added; 6 are changed; none is renamed or removed.
9. The spec is written as approved, as the owner asked.
10. The change is kept as `work-items/147-week-grows.patch` (as specs 130 to 146).

Refs #608.
