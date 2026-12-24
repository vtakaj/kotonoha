# Evidence: spec 130 the shape of home — card with example, stairs and 練習する, four tiles

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: human_review false, no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-24T09:06:23Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change to `src` is the patch | `git apply --check -R work-items/130-home-shape.patch`; patch-ids compared | met | Reverse check succeeds; `git diff origin/main...HEAD -- src \| git patch-id --stable` and the patch both give `ee2d0d41d77a5c8f2020e83394ae5042aa43d729`. `git fetch` failed in the sandbox, so `origin/main` is the local ref (= `main` = merge-base `79834d8`) |
| AC-2 | Every pattern of the chunk set has one example | `src/phraseSets/chunkExamples.test.ts` | met | Example keys equal the ids of `CHUNK_SET`; each example non-empty, `patternWords` finds the pattern, not one of its phrases or swaps. `ac2.txt`: `Tests: 1 passed, 1 total` |
| AC-3 | Home has the shape of the mock | The six tests in "the shape of home (spec 130)" in `src/App.test.tsx` | met | Exact values: first words, meaning, example, pattern words `['I','feel','like']` heavy in `palette.pattern`, Japanese, 練習する in the card with no `N問`, 聞く calls `speak(target,'en')` once, stairs hidden from the screen reader with 5 rising steps, order/names/targets of the tiles, no greeting, ▶, cheer or role, no-chunk case at `home-bottom`. `ac3.txt`: `6 passed` |
| AC-4 | Clock icon | The clock test in `src/Icon.test.tsx` | met | Size, circle `cx 12, cy 13, r 8`, one path, stroke colour, fill and width. `ac4.txt`: `1 passed` |
| AC-5 | The new tests fail without the change | `ac5.txt` and state of the tree afterwards | met | `Tests: 7 failed, 801 skipped, 1 passed` (Icon test and 6 App tests fail; data test passes). Tree clean and patch-id back to AC-1 afterwards |
| AC-6 | Only Scope files change | `git diff --name-only origin/main...HEAD` | met | Only the 6 files in Scope |
| AC-7 | Lint, type check, all tests pass; 801 + 8 | `verify.log`, verifier's re-run of `.koba/verify.sh`, test names base vs HEAD | met | `Tests: 809 passed, 809 total`; exactly 8 new "(spec 130)" tests, none removed or renamed; no `.skip`, `.only` or `xit` added |

## Files touched

- `src/App.tsx`, `src/App.test.tsx`, `src/Icon.tsx`, `src/Icon.test.tsx` (changed)
- `src/phraseSets/chunkExamples.ts`, `src/phraseSets/chunkExamples.test.ts` (added)
- Changes not in the spec: no
- Changes to tests or verification settings: existing tests in `src/App.test.tsx` changed as the spec decides (the count is gone, ▶ checks removed, button and tile names); `.koba/verify.sh`, `.koba/config.json`, lint and Jest settings not touched

## Screenshots

None: the spec asks for none (E2E is off the gate). The operator attaches screenshots to the pull request per `human_check`.

## Verifier's findings

- Weak tests:
  - AC-4: the clock test checks only that there is exactly one path, not its `d`, so it does not prove the hands follow the mock's path.
  - AC-3: the stairs test checks the count and rising heights, but not the five colours of the mock.
  - AC-3: "練習する is the last thing of the card" is checked only indirectly (inside the card, `home-bottom` empty); its position inside the card is not checked.
- Conditional instructions: "If the patch does not apply, stop and write a record" — the patch applied (reverse apply-check succeeds, identical patch-id), so this branch was not taken.
- Conflict with project rules (issue #174): 53 existing tests in `src/App.test.tsx` changed, matching the spec's count, but about 21 are not named in the spec (for example "no pattern practice without the chunk set", "the look of the dashboard", "the amount moves to the new day at local midnight", "practice leaves out a set that is off"); the spec gives examples instead. All pass; the finding is against how the spec was written and does not block the merge.

## Things for a human to check

- The spec's `human_check`: on the simulator with the chunk set on, compare home with the ladder mock (`design/redesign2/ladder/`, still 2): the white card with no line, title and date on the left and five coloured stairs on the right, first words in purple, meaning, 「たとえば」 box with the English example (pattern words purple and heavy), its Japanese and a round 聞く button that reads it aloud, then 練習する with no count; the row of the phrase said last (when there is one), four tiles in one row (型をえらぶ, 場面で言う, 続きを言う, 3秒で言える？) each opening its own screen, the chips of 場面からえらぶ, and この7日間. Whether home fits on one screen of a small iPhone, how it looks at the largest text size, and whether the stairs should keep their black outline. Screenshots of home at the standard and largest text size, and with no chunk on, attached to the pull request.
- Read the 31 new example sentences in `src/phraseSets/chunkExamples.ts` (a proposal for the owner).

## Follow-ups

- `src/Icon.test.tsx`, "the clock of the tile 3秒で言える？ ... (spec 130)": also check the `d` of the hands path, not only that one path exists.
- `src/App.test.tsx`, "the card has stairs of five steps ... (spec 130)": also check the five step colours of the mock.
- `specs/130-home-shape.md`: about 21 of the 53 existing tests changed in `src/App.test.tsx` are not named in the spec, against the CLAUDE.md rule from issue #174. Future specs should list every changed test by name, not by example.
