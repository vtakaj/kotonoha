# Work item 180: 練習する場面 on home

## Request

#730, from the owner: home for adults. Under the card of today, the owner's mock shows 「練習する場面」 with 「すべて見る」 at its right and the scenes as picture cards two to a row (仕事, 日常生活, 雑談, 旅行). The plan of the series: spec 175 made the scenes, spec 176 keeps the chosen one, spec 178 makes 今日の練習 follow it, spec 179 redrew the card; spec 180 puts the scenes on home and lets a press choose one; spec 181 adds the scene screen.

## Decisions

1. The spec is written as approved (the owner approves every spec of this kind). `issues` is empty: this spec does a part of #730, which stays open (Refs #730).
2. One behaviour: the section and the choice. No scene screen, no new icon, no photo file.
3. The scenes are those of `PATH_SCENES` (two today), two to a row; an odd last card keeps half the width. No empty cards for scenes that do not exist (assistant's choice).
4. 「すべて見る」 is not shown until spec 181 gives it a screen to open (assistant's choice).
5. A card: the drawn icon of spec 175 on a disc of the ground colour, the name, 「N / 4 ステップ」 from `sceneProgress` (spec 177), a chevron; the tapped look of spec 093 and the height of a tile of spec 136 (76). The chosen card (the scene 今日の練習 follows) is pale green and read as selected.
6. A press saves the scene through the gateway (spec 176) and shows it at once; a failed save reads back what is kept.
7. `PathScene` gains an optional `photo`; on a photo the name and line sit on a band of the ground colour at the bottom. No file is added; a later spec only adds files and `photo` entries.
8. The section sits after the card and the row 今日言えた, before the tiles, and only while the card of today is shown. The tiles stay until spec 181.
9. 6 tests added (4 in `src/App.test.tsx`, 2 in the new `src/HomeScenes.test.tsx`); 3 existing tests of `src/App.test.tsx` changed (the order of home), each named in the spec; none renamed or removed. The tests go from 1005 to 1011.
10. The patch is made on main with specs 178 (#742) and 179 merged. If it no longer applies, it is made again and not merged by hand.

Refs #730.
