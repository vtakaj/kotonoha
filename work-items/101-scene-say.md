# Work item 101: 場面で言う - answer a question of a scene in your own words

## Request

#349, format 1 「場面で言う」: train producing English without thinking in Japanese. Show no Japanese on the question: only the scene, as a big mark and its English label, and an English question someone would ask in that scene (for example, at a meeting, 「What are you working on?」). The learner thinks for about five seconds and answers aloud or in their head; there is no timer that moves on, no speech recognition and no 聞く. 「例を見る」 then shows two usable sentences taken as they are from 型で言う, from the chunks of that scene. The learner compares and presses 言えた or 言えなかった (no single right answer). Ten questions a round (fewer if fewer exist), then an end screen like 続きを言う's, and back to home. Nothing is saved. The questions are a small fixed list per scene, each mapped to the chunks of the scene whose sentences answer it; the owner reviews the wording. No new image; an existing icon where one fits (icons now, drawings later). Home must stay simple and fit one 375 x 812 screen.

## Decisions

1. The design is the owner's (#349): scene and English question only, free answer, 例を見る with two sentences of 型で言う, 言えた / 言えなかった, 10 questions, an end screen, nothing saved (owner's decision).
2. A new screen `src/SceneSay.tsx` in the structure of `src/ContinueIt.tsx`, with a scene mark and label in place of the heading (assistant's proposal).
3. The questions are a fixed list in `src/sceneQuestions.ts`: 22 questions, three to five per scene, each with chunk ids of its own scene; the wording is a first draft for the owner (assistant's proposal; listed in the spec).
4. Two examples per question: the first sentence of each of the first two chunks on, or both sentences of one chunk; the round mixes all scenes, shuffled, ten at most; `selectSceneSay` sits next to `selectContinue` (assistant's proposal).
5. The entry is a small button 「場面で言う ▶」 at the end of the heading 場面からえらぶ, in the look of 復習する, not a third card (assistant's proposal, following the owner's wish to keep home on one screen).
6. The scene mark is a white disc with a ring in the scene's colour of home, holding the existing icon calendar (meeting) or refresh (progress update), else a dot; `SCENE_COLOURS` moves to `src/scenes.ts` to be shared (assistant's proposal within the owner's "icons now, drawings later").
7. The look follows spec 093: tapped things through `Button` and `SMALL`; the scene mark, the question card and the examples panel only shown, white or `flat`.
