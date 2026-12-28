# Work item 175: the scenes × steps of #730 as data

## Request

#730, from the owner: rebuild home for adults, as scenes × steps with 今日の練習 as its lead. The plan of the series puts the data first: which scenes there are, which patterns each holds, and which practice each of the four steps (基本のひとこと, 表現を広げる, 会話で使う, 実践) starts, so the later specs can keep a scene, record a step and start it.

## Decisions

1. The spec is written as approved (the owner approves every spec of this kind).
2. A pure data module, `src/paths.ts`, with its own tests; no screen changes and nothing imports it yet except its test. `src/App.tsx` and `src/App.test.tsx` are not touched, so the patch does not meet those of specs 173 and 174.
3. Two scenes: 仕事 (会議で, 進み具合を伝える, 考えを伝える: 27 patterns) and 日常生活 (雑談で, 旅行で: 10), built from the scenes of `src/scenes.ts`; a scene's patterns are a plain list, so a pattern may later sit in two scenes.
4. The steps map to the practices that exist: 基本のひとこと = 型で言う, 表現を広げる = 替えて言う, 会話で使う = 続きを言う + 質問に答える, 実践 = 3秒で言える？. No new sentence, question or swap.
5. The example of each scene is its sentence of `CHUNK_EXAMPLES` (none of the sentences practised); icons are the drawn `calendar` and `bubble` (assistant's choice; no icon added).
6. 5 tests added (`src/paths.test.ts`), none changed, renamed or removed; the tests go from 971 to 976.
7. The patch is made on 766b9dd. If it no longer applies, it is made again and not merged by hand.

Refs #730.
