# Work item 125: 「今日 N / M」 in 練習する, and 「もう少し練習する」 climbs the next pattern

## Request

Decision 011 (ladder, merged with #517), the rest of the second step of its order after spec 124: the top line 「今日 N / M」 during the press, with today's share kept within the 25 of R-33 and the two sentences of today's pattern counted inside it; and 「もう少し練習する」 on the end screen, which starts the next pattern's ladder, then today's share goes on (outside it once it is done). One main entry on home is left for the step that reshapes home.

## Decisions

1. Before this spec, practice showed 残り (the sentences left in the press) at the top and nothing of today's amount; the end screen had 「ホームに戻る」 only, and 「今日の分は終わり」 once today's amount was done (found in `src/Practice.tsx`). R-33's 「今日 N / M」 was not built.
2. N is the sentences of today's amount with a try today and M all of it, as `todayAmount` has them (done and left); the count is read from App at each render, so it follows the saves (assistant's choice: one source for home and practice).
3. The sentences of today's pattern lead `todayAmount` and the whole is cut to 25 (decision 011, item 3). The cut falls on the last due phrases (assistant's choice: the new phrases and the pattern are the ladder's purpose).
4. In a ladder 「今日 N / M」 takes the place of 残り, as on the mock `design/redesign2/ladder/`; other practices keep 残り (assistant's choice).
5. 「もう少し練習する」 is primary and 「ホームに戻る」 becomes outline beside it; the next pattern is the first of `selectPatterns` not climbed since the press began (assistant's choice: the mock does not name it).
6. The patch is made on main with specs 123 and 124 applied; both must be merged first (assistant's choice).
7. The change is kept as `work-items/125-today-count-and-more.patch` (assistant's choice).
