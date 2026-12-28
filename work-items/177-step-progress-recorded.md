# Work item 177: step progress is recorded

## Request

#730, from the owner: every step of a scene is open from the start, and the progress is recorded without locking anything (①). The plan of the series records the steps before any screen starts or shows them: spec 177 keeps the record, spec 178 starts 今日の練習 at the first step not yet practised, spec 181 shows each step of a scene with its progress and starts it.

## Decisions

1. The spec is written as approved (the owner approves every spec of this kind).
2. A step counts as practised when a practice of it ends with at least one mark. Per scene and step, the number of such practices and the time of the last one are kept in a new table, `step_progress`, at database version 14, through a new repository on the gateway (`stepProgress`: `list`, `record`). The version step is `CREATE TABLE IF NOT EXISTS`, so it can run again, as version 11 can.
3. The storage checks only the shape of the ids and does not import the scenes or steps, as for the scenes of the settings (specs 163 and 176).
4. A pure helper in a new file, `src/stepProgress.ts`: `sceneProgress(sceneId, records)` lists the four steps in order with their count and last time, and gives the steps practised out of 4. Nothing is locked or hidden.
5. No hook in the practices yet (assistant's choice): the four steps run in four screens, three of which end with `onClose()` only, so an optional prop on `Practice` alone would cover two steps and be passed by nobody. Specs 178 and 181, which start a practice as a step, add the call.
6. The patch touches no file of specs 173 (`src/App.tsx`, `src/App.test.tsx`, `src/heroMessage.ts`, `src/HomeHero.tsx`) and 176 (`src/paths.ts`, `src/paths.test.ts`, `src/storage/settingsRepository.ts`, its test); it was checked to apply on both branches and on the two merged.
7. 7 tests added (2 in `src/storage/database.test.ts`, 3 in the new `src/storage/stepProgressRepository.test.ts`, 2 in the new `src/stepProgress.test.ts`); 32 tests of `src/storage/database.test.ts` changed only in the version they expect (13 to 14), each named in the spec; none renamed or removed. The tests go from 976 to 983.
8. The patch is made on 9ab7402. If it no longer applies, or another spec has taken version 14, it is made again and not merged by hand.

Refs #730.
