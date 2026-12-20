---
id: 064
title: Home lets the learner start from a scene — 会議で, 進み具合を伝える, 雑談で, 旅行で, 考えを伝える
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/064-scenes.md
irreversible: []
issues: [251]
human_check: [the owner looks at home on a build after the merge and compares the scene row with design/home-first-words.html (the row marked 案), and checks that the grouping of the 32 patterns into scenes reads right]
---

## Order

This spec needs the code of spec 061 (`challenge-entry` and its tests) on the base branch: it is run only after the implementation of spec 061 is merged. Before the run, `src/App.test.tsx` on the base branch is read again for lines that assert `dash-leaves` comes directly after `challenge-entry`; if they are not the three named below, this spec is amended (as spec 061 was, record 2026-12-20-01).

## Purpose

A learner who knows where they will speak (a meeting, small talk, a trip) can start from that scene: home shows the scenes, and a tap practises the patterns of that scene.

## Scope

- In scope: a new module `src/scenes.ts` and its test `src/scenes.test.ts`; `src/practiceSelection.ts` (a scene filter for pattern practice) and `src/practiceSelection.test.ts`; `src/App.tsx` (the row on home and starting practice); `src/App.test.tsx` (new tests and the three lines named below)
- Out of scope: `src/phraseSets/chunkSet.ts` (the patterns and phrases do not change); `src/Practice.tsx`; `src/storage/**`; new phrases or patterns; a screen that lists a scene's phrases

## The changes

1. **The scenes.** `src/scenes.ts` exports `SCENES`, in this order, each `{ id, name, chunkIds }` with the chunk ids of `CHUNK_SET`:
   - `meeting`, 「会議で」: `couldnt-make-it-to`, `walk-you-through`, `wrap-up-and-move-on`, `let-me-confirm`, `what-do-you-mean-by`, `check-and-get-back`, `say-again`
   - `progress`, 「進み具合を伝える」: `about-to`, `still-working-on`, `figuring-out-how-to`, `planning-to`, `still-looking-for`, `be-out`, `keep-doing`, `nothing-has-changed-on`, `havent-yet`, `once-we-know`, `waiting-for`
   - `thoughts`, 「考えを伝える」: `depends-on`, `hard-part-is`, `ideally`, `wondering-if`, `looks-like-theres`, `turned-out-to-be`
   - `chat`, 「雑談で」: `came-across`, `recently-ive-been`, `looking-forward-to`, `feel-like`
   - `travel`, 「旅行で」: `takes-about`, `first-time`, `recommendation-for`, `more-slowly`
   Every chunk of `CHUNK_SET` is in exactly one scene.
2. **Pattern practice of a scene.** `selectPatterns(entries, attempts, chunkIds?)`: when `chunkIds` is given, only the entries of those chunks are considered; the order and the size (`PATTERN_PRACTICE_SIZE`) are as today. Without `chunkIds` it is unchanged.
3. **The row.** When at least one scene has a chunk-set phrase that is on, home shows a row (`testID="scene-row"`) directly under `challenge-entry` and above `dash-leaves`: a heading 「場面からえらぶ」 (heavy, 15) and, under it, a horizontal `ScrollView` of chips, one per scene that has a phrase on, in the order of `SCENES`. A chip (`testID="scene-{id}"`, `accessibilityRole="button"`, label 「{name}の型を練習する」) shows the name (heavy, 15) and the number of its patterns that have a phrase on (soft, 13), with a sticker colour fixed per scene, by its place in `SCENES` (meeting `sticker2`, progress `sticker3`, thoughts `sticker5`, chat `sticker1`, travel `sticker4`), whatever chips are hidden and the line colour border, at least 44 high. The row has no 「案」 mark and no dashed border (those were the mock's way of saying "proposal").
4. **A tap.** Pressing a chip starts pattern practice with `selectPatterns(onChunkEntries, attempts, scene.chunkIds)`, as 「型の練習」 does with all patterns. Closing practice brings home back.
5. **No chunk set.** With no chunk-set phrase on, there is no row.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | `SCENES` has the five scenes of change 1 in that order with those names and ids; every chunk id of `CHUNK_SET` appears in exactly one scene, and every id in `SCENES` is a chunk of `CHUNK_SET` | `src/scenes.test.ts`: "every pattern has one scene" |
| AC-2 | `selectPatterns` with all 32 chunks on and no attempts: with `chunkIds` of `chat` it returns exactly the 4 `chat` chunks in the order of `CHUNK_SET` (`came-across`, `recently-ive-been`, `looking-forward-to`, `feel-like`); with `chunkIds` of `progress` it returns 5 chunks, all in `progress` (`about-to`, `still-working-on`, `figuring-out-how-to`, `planning-to`, `still-looking-for`); without `chunkIds` the existing tests of `selectPatterns` pass unchanged (AC-7) | `src/practiceSelection.test.ts`: "pattern practice of a scene" |
| AC-3 | With the chunk set on, home shows `scene-row` with 「場面からえらぶ」 and five chips in the order 会議で, 進み具合を伝える, 考えを伝える, 雑談で, 旅行で, with the counts 7, 11, 6, 4, 4; `scene-row` is directly after `challenge-entry` and directly before `dash-leaves` among the dashboard's children | `src/App.test.tsx`: "home has the scenes" |
| AC-4 | Pressing 「雑談で」 starts pattern practice with exactly the 4 `chat` patterns (the pattern cards seen over the practice are those 4, each once); closing brings home back | `src/App.test.tsx`: "a scene practises its patterns" |
| AC-5 | With only the first six chunks on (`onlyFirstChunks(db, 6)`: `about-to` … `hard-part-is`), the row has exactly two chips, 進み具合を伝える with 4 and 考えを伝える with 2, in that order, with `sticker3` and `sticker5`; with 28 chunks on (no `travel`), the chips are 会議で 7, 進み具合を伝える 11, 考えを伝える 6, 雑談で 4 and no 旅行で; with the chunk set off, there is no `scene-row` | `src/App.test.tsx`: "only scenes with phrases on" |
| AC-6 | The looks: the chips are inside a horizontal `ScrollView`; each chip has the role button, its label, a height of at least 44, its sticker background of change 3 and the line border; the heading heavy at 15, a chip's name heavy at 15 and its count soft at 13; no text 「案」 in `scene-row` and no `borderStyle: 'dashed'` on the row or its chips; every text of the row has a palette colour and the typeface | `src/App.test.tsx`: "the look of the scenes" |
| AC-7 | Existing tests are not changed, except the three lines named below | `git diff --numstat origin/main...HEAD -- src/practiceSelection.test.ts` shows 0 deleted lines; `git diff --numstat origin/main...HEAD -- src/App.test.tsx` shows 3 deleted lines, the ones named below |
| AC-8 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only `src/scenes.ts`, `src/scenes.test.ts`, `src/practiceSelection.ts`, `src/practiceSelection.test.ts`, `src/App.tsx`, `src/App.test.tsx`, `specs/064-scenes.md`, `work-items/064-scenes.md`, and files under `.koba/evidence/064/` |
| AC-9 | The checks pass | `.koba/verify.sh` passes |

## Existing tests this spec changes

Three lines of `src/App.test.tsx` assert that `dash-leaves` comes directly after `challenge-entry`; the scene row now sits between them. Each line `expect(<list>.indexOf('dash-leaves')).toBe(<list>.indexOf('challenge-entry') + 1);` is replaced by two lines: `scene-row` directly after `challenge-entry`, and `dash-leaves` directly after `scene-row`. The lines are in:

- "the row sits under today's card" (spec 060, as changed by spec 061): one line
- "home has the 3-second challenge" (spec 061): two lines (the layout with no `ok` attempt and the one after a phrase was said)

Nothing else of these tests changes.

## Decisions for a human

- None open. The owner asked (2026-12-20) to work through the issues without stopping for questions. The grouping into five scenes, with 「考えを伝える」 added for the six patterns the mock left out, is in the work item and can be changed on the pull request.
