# Work item 130: the shape of home — example, stairs, tiles

## Request

Decision 011 (ladder), the fourth step of its order, the part 「ホームの形（例文、階段、タイル）」: the card of home has an example of today's pattern, the stairs and four tiles; there is no greeting and no state (item 8). The main button stays 「練習する」 with no count, and the tabs, the calendar, the phrase sets, the settings and the small entrances of home stay; nothing is taken away (item 7). The look and the contents of the card and the tiles follow the owner's ladder mock (`design/redesign2/ladder/`, its README and the review).

## Decisions

1. Before this spec, the card of 今日のひとこと目 was a yellow button that practised today's pattern alone (spec 059) with a ▶ of 60; 練習する, with the count 「N問」, was at the bottom of home (specs 092, 097, 124, 125); 3秒で言える？ and 続きを言う were cards, 型の練習 a chip and 場面で言う a small button in the row of the scenes; there was no example on home and no greeting (found in `src/App.tsx` and `src/App.test.tsx`).
2. **Specs 123 to 129 come first.** The patch is made on main 0daa3cb with the patches of specs 123, 124, 125, 127, 126, 128 and 129 applied (assistant's choice: it moves the button of specs 124 and 125, uses the corners of spec 127 and changes tests of specs 124, 125, 127, 128 and 129).
3. The card is shown, not tapped: white, no line; from the top the title and the date with the stairs, the first words in the pattern colour, the meaning, the example with 聞く, then 練習する, as in the mock. The ▶ is gone (the mock folds it into 練習する).
4. 練習する has no count (decision 011, item 7). It is on the card when there is one, at the bottom of home otherwise (assistant's choice).
5. The example of each pattern is new data, `CHUNK_EXAMPLES` (32), none of them a phrase or a swap of its pattern (the mock's reason: no answer before it is said). about-to is the mock's sentence; the other 31 are written for this spec, for the owner to check.
6. The four entrances become the tiles of the mock, in its order and colours, keeping their testIDs, labels and screens; a `clock` icon is added for 3秒で言える？ (the mock's path).
7. The row of the phrase said last and the chips of the scenes stay (assistant's choice: taking the row away would turn the tests of spec 060 into tests of its absence, and the chips are the only way to practise one scene). Both are decisions for the owner.
8. No 「いつもの練習」 button, no progress on the stairs, no change for the largest text size and none to この7日間 (assistant's choice; listed in the spec).
9. The first words keep the size 36 / 42 and take the pattern colour (assistant's choice: the size of home stays).
10. Existing tests are changed in place with the same names; none is removed or renamed. Names that still describe the old shape are listed in the spec (assistant's choice, to keep the names).
11. The change is kept as `work-items/130-home-shape.patch` (assistant's choice).
