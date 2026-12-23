# Work item 124: 練習する starts with today's pattern, then today's share; the notice starts at its first sentence

## Request

Decision 011 (ladder, merged with #517), the second step of its order: one press of 練習する climbs today's pattern first (its card and its two sentences), then goes on to today's share, 10 sentences in all; practice opened from the notice skips the pattern card. The line 「今日 N / M」, the end screen's 「もう少し練習する」 going to the next pattern, and one main entry on home are left for later specs, to keep this change small.

## Decisions

1. Before this spec, 練習する gave the round of spec 083 only (`selectPractice`, today's amount not yet tried first), with no pattern card; today's pattern was practised from its own ▶ (spec 059); a tapped notification gave the chunk's two sentences after its pattern card (found in `src/App.tsx`).
2. The pattern of 練習する is `todayPattern`, the same as the card of 今日のひとこと目 on home, so the two never differ (assistant's choice).
3. The round of spec 083 is taken over the phrases other than the pattern's, and cut to `PRACTICE_SIZE` minus the sentences of the pattern, so no sentence comes twice and one press stays 10 sentences (decision 011, item 2).
4. `Practice` takes `patterns` and `phrases` together (patterns first) and a prop `noCard`; the notice uses the same start as 練習する with its chunk and `noCard` (assistant's choice: decision 011 makes the notice the same press without the card).
5. Since `Practice` now uses `phrases` beside `patterns`, every other start clears the phrases of an earlier 練習する, and the end of a practice clears them (found while making the prototype).
6. The patch is made on main with spec 123 applied; spec 123 must be merged first (assistant's choice: both change `src/Practice.tsx` and two of the same tests).
7. The change is kept as `work-items/124-press-starts-from-pattern.patch` (assistant's choice).
