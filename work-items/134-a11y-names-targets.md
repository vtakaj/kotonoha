# Work item 134: accessibility names and places to press

## Request

Fix the three accessibility points of the UI/UX review of 2026-12-23 as one spec: the places to press under 44 pt on home and フレーズ集 (#509), the label of 3秒で言える？ that differs from its words (#510), and the figures of home and the calendar read apart from their units (#511). How things look does not change.

## Decisions

1. Before this spec, 場面で言う was already a tile of `minHeight: 84` (spec 130); the scene chips were 38 high with a slop of 3 inside a horizontal scroll view as high as they are; the filters of フレーズ集 were 40 high with no slop; `challenge-entry` had the label 「3秒チャレンジ」; `week-phrases`, `week-time`, `dash-today` and `dash-streak` were plain views whose texts were read one by one (found in `src/App.tsx`, `src/PhraseSets.tsx` and their tests).
2. The patch is made on main fb68b66; `src/Practice.tsx` is not touched, as spec 133 changes it at the same time.
3. The places to press grow by a hit slop, not by a bigger chip (assistant's choice: the issue asks for no change in look).
4. The rows that hold the chips and the filters get padding the size of the slop, taken back by a negative margin, because a hit slop never reaches past its parent (React Native's documentation of `hitSlop`); that this explains the issue's figure is unconfirmed on a device (assistant's choice).
5. 場面で言う needs no change since spec 130; a test keeps the tiles at 44 or more (assistant's choice).
6. The label of `challenge-entry` is 「3秒で言える？」, the words shown (the issue's own).
7. The figures are each one accessible element with the issue's words; the time of この7日間, which the issue named no words for, reads 「この7日間、勉強時間 」 and the time (assistant's choice).
8. 型をえらぶ keeps its label 「すべての型を練習する」; it is listed for the owner (assistant's choice: keep to the issues).
9. One existing test is changed ("home has the 3-second challenge"), 5 are added, none removed or renamed.
10. The owner said in chat that the spec may be written as approved.
11. The change is kept as `work-items/134-a11y-names-targets.patch` (assistant's choice).

Refs #509, #510, #511.
