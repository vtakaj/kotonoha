# Evidence: spec 101 場面で言う

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-21T15:58:27Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | Every scene has a look and three to five questions; no Japanese, end in 「?」, all different | Test in `src/sceneQuestions.test.ts` | met | It pins all 5 looks with `toEqual`, checks 3 to 5 questions per scene, no Japanese, the 「?」 ending, unique questions and unique labels. Passes. |
| AC-2 | Every chunk id of a question exists in `CHUNK_SET`, is in the question's scene, and has two sentences | Same file, second test | met | Each chunk id must exist in `CHUNK_SET`, be in `scene.chunkIds` and have 2 phrases. Passes. |
| AC-3 | `selectSceneSay` over all chunks gives 10 different questions, each with its scene and two examples | `src/practiceSelection.test.ts` | met | Checks 10 items, 10 different questions, the scene, the examples by the change-2 rule, and one literal case (`about-to`). Passes. |
| AC-4 | Only questions with a chunk on; one chunk gives its two sentences; none gives `[]` | Same describe | met | Covers a duplicate id, an unknown id, the first-two-chunks rule, one chunk giving both sentences, and `[]` for nothing. Passes. |
| AC-5 | The order follows the random function; `Math.random` by default | Same describe | met | Same seed gives the same order; different seeds and `0` vs `0.999999` give different orders; a spy confirms `Math.random` is the default. Passes. |
| AC-6 | The items given to the screen in its tests are ten questions with two sentences of their scene's chunks | `src/SceneSay.test.tsx` | met | Checks the test fixture against `SCENES` and `CHUNK_SET`. Passes. |
| AC-7 | Before 例を見る: 残り 10, label, question, mark; no examples, no Japanese beyond fixed labels; both marks enabled | Same file | met | Checks 「残り 10」, the label, the question, the mark, no examples, no native, gloss or Japanese scene name, every Japanese text a fixed label, both marks enabled. Passes. |
| AC-8 | After 例を見る: the two examples shown; 例を見る gone; still no Japanese | Same file | met | Shown examples equal `list[0].examples` and are sentences of the question's chunks; 例を見る is gone; no Japanese outside the labels. Passes. |
| AC-9 | A mark goes to the next question with examples hidden; the screen takes only `items` and `onClose` | `git grep -nF` and the test | met | The grep printed 1 line (`src/SceneSay.tsx:14`). The test passes, and its `@ts-expect-error` is enforced by `tsc`, which passes. |
| AC-10 | Ten questions; 6 言えた / 4 言えなかった gives 「6 / 10 言えた」; ホームへ calls `onClose` once | Same file | met | 6 言えた and 4 言えなかった give `'6 / 10 言えた'`; ホームへ calls `onClose` once. Passes. |
| AC-11 | Three items give a round of three | Same file | met | Three items give 3, 2, 1, then `'2 / 3 言えた'`. Passes. |
| AC-12 | やめる closes it on a question, with examples shown, and on the end | Same file | met | Loops over the question, examples-shown and end stages; `onClose` is called once on each. Passes. |
| AC-13 | The mark of each scene: disc 96, ring in `SCENE_COLOURS`, icon 48 or dot | Same file | met | Loops over every scene: disc 96, ring 6 in `SCENE_COLOURS`, icon width 48 or a 24 dot. Passes. |
| AC-14 | `expectOneFlatLook` on all stages; card and panel without border; button kinds; themed text | Same file | met | `expectOneFlatLook` passes on all 3 stages; the card and panel have no border; button kinds and themed text are checked. Passes. |
| AC-15 | Home: one `say-entry` in `scene-row` after the heading; dashboard unchanged; opens 「残り 10」 | `src/App.test.tsx`, "場面で言う › home has…" | met | One `say-entry` inside `scene-row`, right after the heading; the dashboard's children are unchanged; opening hides the dashboard, tab bar and header; やめる brings home back. Passes. |
| AC-16 | A whole round from home; attempts 0; leaves, today, streak unchanged; no last-said row | Same describe, "a whole round" | met | 10 different questions, `'4 / 10 言えた'`, `attemptCount` stays 0, the leaves, today and streak are unchanged, no `last-said` row. Passes. |
| AC-17 | The hardware back button closes the screen | Same describe, "the back button" | met | The back handler returns true, the screen closes and home is back. Passes. |
| AC-18 | No `say-entry` with only own phrases, nor with the chunk set off | Same describe, "no 場面で言う without the chunk set" | met (weak test) | Passes, but the "only own phrases" part runs on an empty database (see Weak tests). |
| AC-19 | The button's look, a press area of at least 44 with slop, `expectOneFlatLook` on home and screen | Same describe, "the look of the button" | met | Checks the style values, slop 10/10 (24 + 20 = 44), heavy 13, `icon-play` 12, the heading row (`row` / `space-between`) and `expectOneFlatLook` on home and on the screen. Passes. |
| AC-20 | No storage, leaves, speech or timer | Both commands run by the verifier | met | The `git grep` printed nothing; `git diff --name-only … -- src/storage` printed nothing. |
| AC-21 | No existing test changes | `git diff --numstat` | met | Deleted lines are 0 for all 4 test files. |
| AC-22 | The named home tests pass unchanged | `npx jest -t …` run by the verifier | met | 10 passed (the 5 named tests and the 5 new App tests). The existing tests have no deleted lines. |
| AC-23 | Unit tests are the base count plus 19 | `npx jest` on HEAD and on `abfdc77` (the merge base) | met | 658 on the branch vs 639 at the base, so 19 new (2 + 3 + 9 + 5). |
| AC-24 | Nothing else changes | `git diff --name-only origin/main...HEAD` | met | Exactly the 9 `src/` files in scope. The spec and work item are already on `origin/main` (PR #429), so they do not appear; the criterion only says "prints only". |
| AC-25 | The checks pass | `.koba/evidence/101/verify.log` and `result.json` | met | Lint, type check and unit tests pass, 658/658; `ok: true` at head `f20c41e`. The verifier re-ran lint, the type check and jest: all pass. |

## Files touched

- Added: `src/SceneSay.tsx`, `src/SceneSay.test.tsx`, `src/sceneQuestions.ts`, `src/sceneQuestions.test.ts`
- Changed: `src/App.tsx`, `src/App.test.tsx`, `src/practiceSelection.ts`, `src/practiceSelection.test.ts`, `src/scenes.ts`
- Changes not in the spec: no
- Changes to tests or verification settings: no (`.koba/verify.sh`, `.koba/config.json`, lint and tsconfig settings, `package.json` unchanged; no existing test lost a line; no `.skip` or `.only`)

## Screenshots

None (E2E is off the gate; no criterion asks for a screenshot).

## Verifier's findings

- Weak tests
  - **AC-18** (`src/App.test.tsx`, "場面で言う › no 場面で言う without the chunk set"): the first part checks "only own phrases" on `sharedDatabase()`. That database is empty (`createTestDatabase` only migrates), so no own phrase is on. The test would still pass if the button showed whenever any phrase is on. This is the same defect #426 found in the matching 続きを言う test, which spec 100 fixes by calling `addPhrase(...)` first.
  - **AC-3** (`src/practiceSelection.test.ts`): the expected examples are worked out again with the same expression as the implementation. One literal case (`about-to`) and the literal case in the AC-4 test reduce the risk.
  - **AC-6** (`src/SceneSay.test.tsx`): it checks the test's own fixture builder (`items()`/`examplesOf`), not code that ships. That is what the criterion asks, but it shows nothing about the implementation.
  - **AC-7**: the mark is only checked to exist (`toBeTruthy`). Its look is covered by AC-13.
- Points that could not be checked from the evidence: the `human_check` items below.
- Conditional instructions in the spec: none. No record was required.
- Conflicts with the project's testing rules: none (no E2E or screenshot asked; no press on an unmounted element; no timing dependence).

## Things for a human to check

- From the spec's `human_check`, on a 375 x 812 iPhone:
  - that the 「場面で言う ▶」 button at the right end of the heading 場面からえらぶ is easy to find and press, and reads as something to tap
  - that home still fits on one screen down to the bar of the leaves panel
  - that the question screen shows no Japanese beyond the fixed labels
  - that the scene mark and its English label read as the scene
  - that the question (heavy 30) reads well, including 「Were you at yesterday's meeting?」
  - the wording of the 22 questions and their two examples each
  - that 例を見る shows the two sentences on a light grey panel
  - the end screen 「n / 10 言えた」 and ホームへ

## Follow-ups

- In `src/App.test.tsx`, "場面で言う › no 場面で言う without the chunk set" (AC-18) checks "only own phrases" on an empty database. Register an own phrase with `addPhrase('おはよう', 'Good morning')` and assert `practise-button` is shown before asserting `say-entry` is absent, as spec 100 does for 続きを言う.
