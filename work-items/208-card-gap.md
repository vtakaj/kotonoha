# Work item 208: the answer right under the Japanese

## Request

#832 (filed by the owner, 2026-12-30): on the card of practice seen on a device (7/10, 出張はどうでしたか / How was your business trip?), the Japanese sits at the top and the English answer far below it, so the two do not read as one question, and the gap looked bigger than before. Wanted: the English right under the Japanese; the height and the vertical placement of the card reviewed and unneeded blank space removed; no large jump of the layout before and after the answer shows or between the two blocks of spec 200 (the core, then the chunk 500 ms later); with large text sizes neither the Japanese nor the English cut off or overlapped. Find what makes the gap, say which spec made it larger, and make the smallest change that puts the answer directly under the Japanese with a step of the spacing scale of spec 189, keeps the answer's place reserved so revealing it moves nothing, and lets the card grow and scroll at large text sizes. Everything else stays as it is.

## Decisions

1. The spec is written as approved. `issues` is [832] (Closes #832).
2. The cause is the time bar (24 pt, spec 029) and, on a sentence said twice or more, the note 「N秒に短縮」 (spec 077) between the Japanese and the answer on the card, each with the card's gap of 16; after the wait they only fade and keep their space, so the answer stood 56 pt (about 92 pt with the note) under the Japanese. Spec 190 (Noto Sans JP and Inter) adds about 13 pt of empty line between the two texts (read from the bundled font files; the comparison with the system fonts before it was not measured). Specs 195, 200, 204 and 206 changed no style of this card.
3. The Japanese and the answer go into one new container, `answer-pair`, with a gap of `spacing.sm` (8, the step between the phrase and the translation of the Phrase Card) and no other style. The bar and the note follow the pair in the card and fade in place as before.
4. The answer keeps every word in the tree from the start (hidden words in the colour of the card), so its lines stay reserved under the Japanese and nothing moves when it shows. No height, line height, line limit or text size cap is added.
5. The card's look (padding 24, gap 16), `PracticeMiddle`, the tokens, the Phrase Card, the card of 続きを言う and 質問に答える, and every timing are not changed. No new or changed UI string, no new spacing step, no new dependency.
6. Tests: 4 added in a new group of `src/Practice.test.tsx`; none renamed or removed; 1 existing test changed ("the question and the place of the answer on one card": the children of the card are now the pair and the bar). The tests go from 1091 to 1095.
7. The gap size, the place of the bar, the space left at the bottom of the card and the centring of the card are written under "Decisions for a human" with a recommendation.
8. The patch covers `src` and is made on `origin/main` at `a7c8516`. If it no longer applies, it is made again and not merged by hand.

Closes #832.
