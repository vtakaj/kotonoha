# Work item 176: the chosen scene is kept

## Request

#730, from the owner: a recommended scene is shown, the learner may choose another, and the chosen scene is remembered and followed by 今日の練習 (②). The plan of the series keeps the choice before any screen shows or sets it: spec 176 saves the scene, spec 178 makes 今日の練習 follow it, spec 180 lets the learner choose it.

#736, a follow-up of spec 175 from its verifier: no test checks that the example of a scene is none of the sentences practised of its pattern, as spec 175 says.

## Decisions

1. The spec is written as approved (the owner approves every spec of this kind).
2. The scene is saved as a key of the `settings` table (`pathScene`) through `settingsRepository`, as the scene of 型をえらぶ is (spec 163); no migration, since a new setting is a new key. The storage checks only the shape of the id and does not import the scenes.
3. Pure functions in `src/paths.ts`: `saidPatterns`, `recommendedScene` (the scene with the most patterns not yet said; ties go to the first scene in `PATH_SCENES`) and `currentScene` (the saved scene, or the recommended one for nothing saved or an unknown id).
4. A pattern counts as said once one of its sentences has a saved 言えた, as 言えた回数 and 最近言えた count it (assistant's choice; the leaf of 今日のひとこと目 is the other choice, left to the owner).
5. No screen change; `src/App.tsx` and `src/App.test.tsx` are not touched, so the patch does not meet those of specs 173 and 174.
6. The check of #736 is a new test, so the spec closes #736 and changes no test of spec 175.
7. 5 tests added (4 in `src/paths.test.ts`, 1 in `src/storage/settingsRepository.test.ts`), none changed, renamed or removed; the tests go from 976 to 981.
8. The patch is made on bd15914. If it no longer applies, it is made again and not merged by hand.

Refs #730. Closes #736.
