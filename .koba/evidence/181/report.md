# Evidence: spec 181 the scene screen with its four steps

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: human_review false, no reasons)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-28T07:05:14Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | The verifier re-ran both checks on HEAD 5707943 | met | `git apply --check -R work-items/181-scene-screen.patch` succeeded. `git diff origin/main...HEAD -- src \| git patch-id --stable` gave `a9f232a5f7f91708a3944dd101688b199e40b337`, the same as the patch file and the spec. `ac4.txt` ends with the same id (step 15) |
| AC-2 | The new tests pass | `ac2.txt`; the verifier re-ran `npx jest src/App.test.tsx -t "spec 181"` | met | `ac2.txt` reads `Tests: 375 skipped, 6 passed, 381 total` with no `●` lines; the re-run gave the same. The six test names match the spec's list |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | The three commands of AC-3 against origin/main (af77c6f, the merge base) | met | `--name-only` lists only `src/App.test.tsx`, `src/App.tsx`, `src/SceneSteps.tsx` (spec and work-item files were already on main). No `test(`, `it(` or `describe(` line removed. `src/App.test.tsx` removes 0 lines. Only the two spec-180 tests change, by an added `back-button` press (plus one comment line) |
| AC-4 | The tests catch the listed breaks | `ac4.txt`, steps 2 to 15 | met | `st` printed `1 1` in every step and `0 4` in step 8. Each run had 381 tests. Failed counts and names match the spec for every step: 8, 1, 1, 2, 3, 4, 1, 1, 1, 1, 1, 1, 1. The final patch id equals AC-1's; `.bak/` is gone and `git status` shows only `.koba/evidence/181/` |
| AC-5 | The checks pass, and the tests are 6 more | `verify.log` against `baseline.txt` and `result.json` | met | `verify.log`: lint, type check and unit tests pass, `Tests: 1017 passed, 1017 total`. `baseline.txt` (at af77c6f, exit 0): `Tests: 1011 passed`. `result.json`: `ok: true`, `exit_code: 0`, head 5707943, no uncommitted files |

## Files touched

- `src/SceneSteps.tsx` (added), `src/App.tsx` (changed), `src/App.test.tsx` (changed)
- Changes not in the spec: no (the `src` diff has the patch's own patch-id)
- Changes to tests or verification settings: tests only as listed in the spec (6 added, 2 spec-180 tests with an added `back-button` press); no change to `.koba/`, `package.json` or lint settings

## Screenshots

None. E2E and screenshots are off the gate in this project (owner's decision of 2026-12-13); the spec asks for none.

## Verifier's findings

- Weak tests:
  - "型をえらぶ of 基本のひとこと …" checks `shown.length > 0` and that every pattern shown belongs to the scene, looser than "すべて is the patterns of the scene": a list missing some would pass. It checks the chips by testID (`scene-chat`, `scene-travel`), not by the words 雑談 and 旅行, and does not check the 仕事 chips (会議で, 進み具合, 考え).
  - "替えて言う of 表現を広げる …" checks only the first pattern, its sentences and its first swap; "the first 2 patterns of the scene" is not checked.
  - "the first press on a step … (spec 153), once" covers only 続きを言う. The first press on 型をえらぶ, 質問に答える and 3秒で言える？, and "a line seen from a tile is not shown again from a step, and the other way round", are not tested.
  - "続きを言う, 質問に答える and 3秒で言える？ …" checks only the first card of 3秒で言える？ against the scene's phrases.
  - No spec-181 test for "with none of the scene's patterns on, the practices take every pattern on", nor for "やめる of a practice of 型をえらぶ goes back to 型をえらぶ" when started from the scene screen.
  - None of these gaps is in the AC-4 list, so they do not block.
- Points that could not be checked from the evidence: the output of the "Before this spec" checks is not in the folder; the verifier re-ran them against origin/main (af77c6f): the four `grep -c` give `1`, `1`, `2`, `0`.
- Conditional instructions in the spec: the "if `git apply --check` fails" fallback was not taken; the patch applied unchanged (the committed `src` diff has the patch's patch-id), so no record was needed. The spec says the patch was made on 33c1538 plus specs 178–180 while the base here is af77c6f; since the patch applied unchanged and the counts match (1011 → 1017, 381 tests in the file), this has no effect. `git fetch origin` was not possible in the run (no network); the local origin/main af77c6f was used.
- No conflict with the project's testing rules. Slowest new test: 192 ms ("替えて言う of 表現を広げる …"), the others 25 to 46 ms.

## Things for a human to check

- The look of the scene screen on an iPhone (375 x 812): the back row with the scene's name, the icon on its disc and 「N / 4 ステップを練習しました」, the four steps as flat panels with their number, name and line, and their buttons with the border; whether all four steps fit on one screen. No screenshot was taken (E2E is off the gate), so this needs a look on a device.
- The words 「N / 4 ステップを練習しました」, 「N回 練習しました」, 「まだ練習していません」, and 型をえらぶ as the button of 基本のひとこと.
- The open "Decisions for a human" in the spec, especially the split: until the next spec, home keeps both the tiles (every pattern on) and the steps (the scene's patterns).

## Follow-ups

- `src/App.test.tsx`, "替えて言う of 表現を広げる …": also check that the second card set is the scene's second pattern in pattern-practice order, so that "the first 2 patterns of the scene" is tested.
- `src/App.test.tsx`, "型をえらぶ of 基本のひとこと …": compare the patterns shown under すべて with the full list of the scene's patterns, check the chip labels (雑談, 旅行), and check the 仕事 chips (会議で, 進み具合, 考え).
- `src/App.test.tsx`, spec 181 group: test that the first press on 型をえらぶ, 質問に答える and 3秒で言える？ shows its tile's line, and that a line seen from a tile is not shown again from the step (and the other way round).
- `src/App.test.tsx`, spec 181 group: test that with none of the scene's patterns on, the step practices take every pattern on.
- `src/App.test.tsx`, spec 181 group: test that やめる of a practice opened from 型をえらぶ, reached from the scene screen, goes back to 型をえらぶ.
