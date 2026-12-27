# Work item 164: 質問に答える names its scene as 型をえらぶ does, and says 「英語で答えよう」

## Request

On 質問に答える the scene of a question was shown by its English label (Traveling, Giving an update …), while 型をえらぶ shows the same scenes in Japanese (旅行で, 進み具合を伝える …); and 質問に答える had no line saying what to do, where 続きを言う says 「自分の言葉で続けよう」 (#603). The owner decided on 2026-12-27 to take both recommendations: (1) the scene of 質問に答える takes the Japanese name and the colour of the same scene on 型をえらぶ; (2) a line 「英語で答えよう」 is shown, as 続きを言う shows its line.

## Decisions

1. Both points go in one spec, written as approved (owner's instruction).
2. The scenes match one to one by id (meeting 会議で, progress 進み具合を伝える, thoughts 考えを伝える, chat 雑談で, travel 旅行で); no scene is left without a match. The `label` of `SCENE_LOOKS` is read from `SCENES`, not written twice (assistant's choice).
3. The ring of the screen of 質問に答える already had the colour of the chip on 型をえらぶ (`SCENE_COLOURS`) and is not changed. A step of a ladder gets a row under its pill: a dot in the colour of the scene and its Japanese name (assistant's choice).
4. The line 「英語で答えよう」 (`SAY_HEADING`) stands directly above the card of the question, in the style of 「自分の言葉で続けよう」 (heavy 24); on a step it replaces the English label as `talk-heading` (assistant's choice of the place).
5. The name and the line are read text, so they are not capped (spec 139) and have no accessibility label of their own; the dot is not read.
6. The pill 質問に答える of spec 163 (`sticker3`) is the colour of 進み具合を伝える; this is left to the owner in Decisions for a human of the spec, with `PRACTICE_COLOURS` as the one place to change.
7. Spec 163 is merged first. The patch is made on its state (ac5943f, spec 163 applied to 3fcca22) and does not apply without it. If it no longer applies, it is made again on the new `origin/main` and not merged by hand.
8. 4 tests are added and 5 changed (one renamed, none removed); the tests go from 956 to 960.
9. `docs/` and `design/` are not changed; what decision 011, the store listing and the reference drawings may need is in Decisions for a human of the spec.
10. The change is kept as `work-items/164-answer-scene-in-japanese.patch` (assistant's choice).

Refs #603.
