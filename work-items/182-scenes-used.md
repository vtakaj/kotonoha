# Work item 182: progress as the scenes the patterns said were used in

## Request

#730, plan row 182: show progress as 「○場面で使えた」 (the patterns said, in how many scenes), on the scene screen and on the growth card of home; no XP. Follow-up #755 (two test points of spec 185) is folded in.

## Decisions

1. The spec is written as approved (the owner approves every spec of this kind). `issues` is [755]: both points of #755 are covered. #730 stays open (Refs #730).
2. One pure module, `src/sceneUse.ts`, with its own test file. A pattern is said as in spec 176 (`saidPatterns`), counts for every scene it sits in (spec 175), and only patterns with a sentence on count. Nothing new is saved.
3. The scene screen shows 「この場面で使えた型 N / M」 under its line, over every try saved (the progress of the scene). この7日間 on home shows 「N場面で使えました」 at its end, over the last 7 days like the rest of the panel, and nothing at 0 (as 今週○日). Assistant's choice; the split and the words are questions for the owner.
4. Calm look: the soft words of the lines beside them, palette colours, no border, no shadow (spec 093). No points, levels or streaks.
5. Tests: 8 added (5 pure, 3 in `src/App.test.tsx`), 3 changed in place (one R-31 test whose 言えた now shows the line; the two tests of spec 185 named in #755). The tests go from 1020 to 1028.
6. The patch is made on main with spec 186 merged. If it no longer applies, it is made again and not merged by hand.

Refs #730, #755.
