# Work item 136: home fits on one screen

## Request

Fix the three points the owner found on home on a real iPhone on 2026-12-24 as one spec: take away the stairs at the top right of the card of 今日のひとこと目 (#560, the owner's decision, reversing that point of spec 130), make home fit on one screen of an iPhone 6.1" at the standard text size so that この7日間 is not cut in half (#561), and keep the icons of the four tiles at one height whatever the lines of their names (#562). At a text size where home cannot fit, the way it is cut is recorded as a point to decide.

## Decisions

1. Before this spec, home had the stairs beside the title of the card (an SVG of five steps, spec 130), a card with padding 20 and gap 12, tiles 84 high with the disc and the name centred, and a row under home (`home-bottom`) 56 high even when it was empty because 練習する was on the card (found in `src/App.tsx` and `src/App.test.tsx`).
2. The patch is made on main 3734ca1 (specs 133 and 134 merged, spec 135 approved) with the patch of spec 135 applied, so that it applies to main once spec 135 is merged.
3. The stairs go with nothing in their place (the owner's decision in #560).
4. Home is made to fit by the sizes around the text only: the empty row takes no height, the card has padding 16 and gap 10, and the tiles are 76 high; the sizes of the text, 練習する and the places to press stay (assistant's choice: the least visible change that fits, with about 90 pt to spare on the simulator).
5. With no card (no chunk on), the row under home keeps its 56 points for 練習する (unchanged).
6. The disc of a tile is pinned to its top (`justifyContent: 'flex-start'`); a fixed height for the name was not taken, as it would cut a name at a larger text size (assistant's choice).
7. At text sizes where home does not fit (on the simulator from extra-extra-extra-large), nothing changes in this spec; three ways to make the cut look intended are listed for the owner (assistant's choice: the request asked to record it as a point to decide).
8. The data of the chunk set (`CHUNK_SWAPS`) is not touched: spec 137 changes it at the same time.
9. 3 tests are added, 3 changed in place, 1 removed (the test of the stairs of spec 130), none renamed.
10. The spec is written as approved, as asked when it was requested.
11. The change is kept as `work-items/136-home-fits.patch` (assistant's choice, as specs 130 to 135).

Refs #560, #561, #562.
