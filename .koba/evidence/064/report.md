# Evidence: spec 064 home lets the learner start from a scene

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-20T03:14:05Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | Every pattern has one scene | `src/scenes.test.ts` "every pattern has one scene" | met | Compares ids and names in exact order, counts per scene `[7, 11, 6, 4, 4]`, and the exact `chat` list; checks `SCENES` and `CHUNK_SET` hold the same chunks with no duplicates. `src/scenes.ts` read against the lists in change 1 and they match. Test passed on re-run |
| AC-2 | Pattern practice of a scene | `src/practiceSelection.test.ts` "pattern practice of a scene" | met | Compares the exact `chat` list (4) and `progress` list (5); without `chunkIds` it gives the first 5 chunks. Numstat `23 0`, so no existing test changed. Test passed on re-run |
| AC-3 | Home has the scenes | `src/App.test.tsx` "home has the scenes" | met | Checks the heading inside `scene-row`, exact chip order, names and counts `7, 11, 6, 4, 4`; `scene-row` directly after `challenge-entry` and `dash-leaves` directly after `scene-row`. Test passed |
| AC-4 | A scene practises its patterns | `src/App.test.tsx` "a scene practises its patterns" | met | Presses the chip by role and label; pattern cards equal the 4 `chat` patterns in order, each once; reaches the result screen, presses ホームに戻る, and `scene-row` is back. Test passed |
| AC-5 | Only scenes with phrases on | `src/App.test.tsx` "only scenes with phrases on" | met | With `onlyFirstChunks(db, 6)` the chips are exactly progress 4 and thoughts 2, with `sticker3` and `sticker5`; with travel phrases deleted, 4 chips with counts 7, 11, 6, 4 and no `scene-travel`; with `set_off` for `chunks-1` there is no `scene-row`. Test passed |
| AC-6 | The look of the scenes | `src/App.test.tsx` "the look of the scenes" | met | Horizontal ancestor between chip and row; per chip: role, label, `minHeight >= 44`, sticker colour, `palette.line` border, not dashed; heading and name heavy 15, count `fonts.body` / `textSoft` 13; no 案 in the row, row not dashed; `expectEveryTextThemed()`. Test passed |
| AC-7 | Existing tests changed only as named | `git diff --numstat origin/main...HEAD` | met | `src/practiceSelection.test.ts` `23 0`; `src/App.test.tsx` `135 3`. The 3 deleted lines are the `dash-leaves`-after-`challenge-entry` lines at base lines 4380, 4494, 4516, each replaced by the two lines the spec gives |
| AC-8 | Only files in scope change | `git diff --name-only origin/main...HEAD` | met | Only the six `src/` files in scope are changed |
| AC-9 | koba-verify passes | `.koba/evidence/064/verify.log`, `result.json`, verifier's re-run | met | `ok: true`, exit code 0, head `103f0eb` = HEAD; 456/456 passing; verifier's re-run of `.koba/verify.sh` exited 0 |

## Files touched

- `src/App.test.tsx` (changed)
- `src/App.tsx` (changed)
- `src/practiceSelection.test.ts` (changed)
- `src/practiceSelection.ts` (changed)
- `src/scenes.test.ts` (added)
- `src/scenes.ts` (added)
- Changes not in the spec: no
- Changes to tests or verification settings: no change to verification settings. In tests, only the 3 lines the spec allows were removed from `src/App.test.tsx`, each replaced by the two stricter assertions the spec gives

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak test, AC-1 "every pattern has one scene": only the `chat` list is compared exactly. For the other four scenes the test checks the count per scene and that all chunks together match `CHUNK_SET`. It would not catch two chunks swapped between scenes of the same size (for example `say-again` and `ideally`). The AC-5 six-chunk case catches only part of this. The code matches the spec when read by hand.
- Weak test, AC-6 "the look of the scenes": the horizontal check looks for any ancestor with `horizontal === true`; it does not check that the element is a `ScrollView`. Minor.
- Conditional instruction ("Order": re-read `src/App.test.tsx` on the base branch for `dash-leaves`-after-`challenge-entry` lines; amend the spec if they are not the three named): `git show main:src/App.test.tsx` has exactly three such lines, at 4380, 4494 and 4516, in the tests the spec names. The no-amendment branch holds. Spec 061 is merged (`e355e36`), as required.
- Conflicts with the project's testing rules: none. No E2E or screenshot asked; time-dependent behaviour uses fake timers; no button is pressed again after being unmounted.

## Things for a human to check

- On a build after the merge, look at home and compare the scene row with `design/home-first-words.html` (the row marked 案), and check that the grouping of the 32 patterns into scenes reads right (spec `human_check`).

## Follow-ups

- `src/scenes.test.ts` "every pattern has one scene" (AC-1) should compare the full `chunkIds` list of each of the five scenes, not only `chat`, so that a swap between scenes of equal size fails.
- `src/App.test.tsx` "the look of the scenes" (AC-6) should check that the horizontal ancestor of a chip is a `ScrollView`, not only that it has `horizontal === true`.
