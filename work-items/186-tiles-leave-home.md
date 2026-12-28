# Work item 186: the four tiles leave home

## Request

#730, plan row 181 and the owner's mock: home has no tiles; the practices they opened are the steps of each scene. Spec 181 made the scene screen and left the tiles on home, so that moving the tests that press a tile is its own change. This work item does it. Follow-up #752 (tests of the scene screen) is folded in.

## Decisions

1. The spec is written as approved (the owner approves every spec of this kind). `issues` is [752]: every point of #752 is covered. #730 stays open (Refs #730).
2. `src/App.tsx` only: the tiles, their props on `Dashboard`, the `Tile` component, its styles and `TILE_NAME_MIN_SCALE` go. Home is the line of the day, today's card, 今日言えた, 練習する場面, この7日間.
3. Every practice of a tile stays reachable from a step (型をえらぶ, 質問に答える, 続きを言う, 3秒で言える？); no tile opened anything else. 型をえらぶ over every pattern at once has no way in any more (assistant's choice, a question for the owner).
4. The lines of spec 153 keep their names `tile-…`, so a line seen on a tile is not shown again from the step.
5. Tests: a helper `openStep` opens a step from a scene card; `openPatterns` and `startPatternPractice` go through it. 3 tests added, 6 removed (the look of a tile), 19 renamed and 45 changed in place, each named in the spec. The tests go from 1023 to 1020.
6. Not here: recording a step practised from the scene screen (what counts for 続きを言う, 質問に答える and 3秒で言える？ is the owner's decision).
7. The patch is made on main with specs 181 and 185 merged. If it no longer applies, it is made again and not merged by hand.

Refs #730, #752.
