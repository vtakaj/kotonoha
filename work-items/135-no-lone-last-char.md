# Work item 135: no lone last character

## Request

Fix the two line-break points of the UI/UX review of 2026-12-24 as one spec, on the screen side: the tile 「3秒で言える？」 that breaks so that 「る？」 is alone on a second line (#550), and the Japanese sentence of a practice card whose last character falls alone onto the next line (#551). The words of the tile and the sentences of the sets do not change, and a sentence is never cut.

## Decisions

1. Before this spec, the name of a tile was a plain `Text` (13 pt, line height 16, centred) with no line limit; the Japanese sentence of the card (`native-sentence`, 24 pt, centred) had no line limit and React Native's default line breaking (found in `src/App.tsx`, `src/Practice.tsx` and their tests).
2. The patch is made on main 2fcad21 (spec 133 merged) with the patch of spec 134 applied, so that it applies to main once spec 134 is merged.
3. The words of the tiles stay; a shorter name is left to the owner (the issue's own).
4. The name of every tile is one line and gets smaller to fit (`numberOfLines={1}`, `adjustsFontSizeToFit`, `minimumFontScale` 0.6), the same for the four tiles (assistant's choice of 0.6 and of all four).
5. The sentence of the card keeps its size and no line limit; `lineBreakStrategyIOS="push-out"` and `textBreakStrategy="balanced"` choose a break with no lone last character (assistant's choice: `adjustsFontSizeToFit` shrinks only to a line limit or a fixed height, and a line limit could cut a sentence).
6. No comma is added to the data (the request).
7. Only the card of practice changes; the other screens with a Japanese sentence are listed for the owner (assistant's choice: keep to the issues).
8. jest cannot measure a line break; the tests check the props, the words and the look, and the break itself is the human check.
9. 3 tests are added, none changed, removed or renamed.
10. The spec is written as approved, as asked when it was requested.
11. The change is kept as `work-items/135-no-lone-last-char.patch` (assistant's choice).

Refs #550, #551.
