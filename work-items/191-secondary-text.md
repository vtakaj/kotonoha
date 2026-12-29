# Work item 191: the soft text in the Secondary Text token

## Request

#769: the owner's design system (Hitokotome Design System v1.0) names Secondary Text `#7D887F` for supporting text. The owner decided on #769 (comment of 2026-12-28 12:50 UTC) that Secondary Text is `#7D887F`, as in the issue, on the Background `#F8F7F2`, after checking in a sample how pale it looks. Spec 188 kept the soft text at `#5C574E` because of the 4.5:1 of spec 148. Make the soft text draw from the token `secondaryText`, and change the contrast tests narrowly so that secondary text has its own documented floor and every other text keeps 4.5:1. Fold in the first point of #773 (the token scan of spec 188 matched only quoted hexes).

## Decisions

1. `issues` is []: #769 is a larger redesign and stays open (Refs #769). #773 is only half covered: its first point (the scan for a hex in any position) is done here; its second point (file names in the evidence of spec 188, AC-4 step 6) is about spec 188's evidence and cannot be covered by code, so #773 stays open for it.
2. `textSoft` in `src/theme.ts` takes `colors.secondaryText`. The whole role is Secondary Text: every use of it is supporting text or a soft mark (notes, hints, counts, glosses, placeholders, the inactive tabs, chevrons), and nothing in `text` moves. No screen file changes; the role carries the colour.
3. The role keeps its name `textSoft` (renaming it touches 120 lines for no visible change).
4. Contrast: spec 148's 4.5:1 test leaves out `textSoft` and is renamed; every other text colour keeps 4.5:1. Secondary text has a floor of 3:1 on the ground, the card and the flat face, with the ratios pinned (3.43, 3.68, 3.13). On the coloured fills it is under 3:1 (leafPale 2.90, the stickers 2.42 to 2.73); the test pins those measured ratios, and the fills are not changed: they go to the owner as open points of the spec. A tag of a set is 3.26:1 or more.
5. The scan "no file of src writes the colour of a token itself" matches a token's hex in any position (quoted, template literal, bare, comment), in either case, with an optional alpha pair, and not as the start of a longer hex; it lists its samples beside their results.
6. Not here: the fills, fonts and typography, the bottom bar's code and labels (its inactive label and icon change colour with the role: an open point), the heading of home, `MAX_FONT_SCALE`, the leaf states, the stickers, `docs/`.
7. Tests: 3 added (`src/design-system/tokens/colors.test.ts`), 4 renamed and changed, 1 changed. The tests go from 1048 to 1051.
8. The patch covers `src` and is made on `0952bad` (main `ec62662` with specs 188, 189 and 190). It is applied once those three are on main; if it no longer applies, it is made again and not merged by hand.

Refs #769. Refs #773.
