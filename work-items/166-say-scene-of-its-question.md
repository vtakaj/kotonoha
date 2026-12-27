# Work item 166: the test of spec 164 checks that each question is under the name of its own scene

## Request

Point 2 of #692: the test of spec 164 in `src/App.test.tsx` only checks that the scene name shown is the name of one of the chips. For each question, look up its own scene in `SCENE_QUESTIONS` and check that the name shown is that scene's. Tests only: the app does not change. Point 1 of #692 is fixed in koba.

## Decisions

1. The spec is written as approved (owner's instruction).
2. Four lines are added to the test; nothing is removed, and no test is added: the count of the tests stays (assistant's choice to keep the older check of "some chip").
3. The break of AC-4 moves the scene of the whole screen (name and ring) in `src/SceneSay.tsx`, for the run only; a name moved alone already failed at the ring's colour.
4. The patch is made on 36593b8 with spec 165 applied; spec 165 is merged first. If it no longer applies, it is made again and not merged by hand.
5. `docs/` is not changed.

Refs #692.
