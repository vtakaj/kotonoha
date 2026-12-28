# Work item 181: the scene screen

## Request

#730, from the owner: inside each scene, the steps 基本のひとこと → 表現を広げる → 会話で使う → 実践, all open from the start, with their progress recorded and no lock. The plan of the series: spec 175 made the scenes and steps, spec 177 records the steps practised, spec 180 put the scene cards on home; spec 181 opens a scene from its card and shows its steps, each starting its practice; the tiles of home become those steps.

## Decisions

1. The spec is written as approved (the owner approves every spec of this kind). `issues` is empty: this spec does a part of #730, which stays open (Refs #730).
2. Split: this spec is the scene screen only. The four tiles stay on home; taking them off home (about 70 tests that press a tile) is the next spec, and so is counting a step practised from the screen.
3. A card press opens the screen and still chooses the scene (spec 180). No 「すべて見る」 while every scene is on home (assistant's choice).
4. The screen: the back row with the scene's name, the drawn icon and 「N / 4 ステップを練習しました」, then the four steps of `STEPS` in order as flat panels, each with its number (pale green once practised), name and 「N回 練習しました」 or 「まだ練習していません」 (spec 177). Nothing is locked.
5. A step has one button per practice of `PRACTICE_MODES` it is made of (48 high, the tapped look): 型をえらぶ (opens 型をえらぶ narrowed to the scene, its parts as chips), 替えて言う (new: 2 patterns of the scene with their swaps), 続きを言う and 質問に答える, 3秒で言える？; all over the patterns of the scene.
6. The lines of spec 153 come over what a step opens, once, shared with the tiles.
7. Back and the system back go home; a practice from a step goes home when it closes, except やめる of a practice of 型をえらぶ (back to 型をえらぶ, spec 163).
8. 6 tests added in `src/App.test.tsx`; 2 tests of spec 180 changed (a press of back added, no line removed), each named in the spec; none renamed or removed. The tests go from 1011 to 1017.
9. The patch is made on main with specs 178, 179 and 180 merged. If it no longer applies, it is made again and not merged by hand.

Refs #730.
