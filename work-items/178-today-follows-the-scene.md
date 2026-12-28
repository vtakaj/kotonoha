# Work item 178: 今日の練習 follows the chosen scene

## Request

#730, from the owner: the chosen scene is remembered and followed by 今日の練習 (②), every step stays open and its progress is recorded (①), and home never leaves the learner wondering where to start. The plan of the series: spec 176 keeps the scene, spec 177 records the steps, spec 178 makes 今日の練習 follow the scene and start at its first step not yet practised, spec 179 redraws the card (scene and step pill, 今日の10問／約3分, 練習を始める).

## Decisions

1. The spec is written as approved (the owner approves every spec of this kind).
2. Today's pattern is one of the current scene (`currentScene` of spec 176: the saved scene, or the recommended one), chosen as before (`todayPattern`: one a day among the patterns not yet turned). With no pattern of the scene on, it is one of every pattern on, as before, and the practice counts for no step. The daily notifications take the same patterns, so a notification still names the pattern the card shows that day (R-35).
3. The rest of the ten (today's share of R-33) is not narrowed to the scene: the learner's own phrases and the sets other than the chunk set belong to no scene, and today's amount must stay as R-33 has it. Assistant's choice; see the spec.
4. Today's step is the first step of the scene not yet practised among the three the ladder of 練習する runs (基本のひとこと, 表現を広げる, 会話で使う); once each is practised, the one practised longest ago. 実践 (3秒で言える？) runs on its own screen and is never today's step. A pure function, `todayStep`, in `src/stepProgress.ts`.
5. The ladder is not changed by the step: it already runs the pattern card and sentences, the cards of 替えて言う and the questions of 続きを言う and 質問に答える (specs 124, 128, 129). The step only says what the practice counts for. Starting the ladder at the step (a 表現を広げる day opening with the swap cards, for instance) is left to a later spec (assistant's choice).
6. The practice started with 練習する (or もう少し練習する) on 今日の練習, with the もう少し練習する that follow it, records its step once (`stepProgress.record`, spec 177) when it ends with ホームに戻る or やめる after at least one mark. Practices started anywhere else (型をえらぶ, the tiles, a notification) record nothing.
7. No visible change on home: the card keeps its look (spec 179 redraws it and shows the scene and step). The tests read the step from the database.
8. 6 tests added (3 in `src/App.test.tsx`, 2 in `src/stepProgress.test.ts`, 1 in `src/paths.test.ts`); 11 tests of `src/App.test.tsx` changed, because the pattern of their fixed day (WEDNESDAY, every pattern on, nothing said) is now `walk-you-through` (仕事) in place of `looking-forward-to`; each is named in the spec. None renamed or removed. The tests go from 994 to 1000.
9. The patch is made on main with spec 173 merged (#732). If it no longer applies, it is made again and not merged by hand.

Refs #730.
