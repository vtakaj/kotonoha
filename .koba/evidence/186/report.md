# Evidence: spec 186 the four tiles leave home

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk.human_review is false in result.json, no reasons)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-28T08:04:19Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Running `git apply --check -R work-items/186-tiles-leave-home.patch` on the branch succeeds. The patch-id of `git diff origin/main...HEAD -- src` and the patch-id of the patch file are the same: `7a1ed979308bc6fc517781d50a5992fb8ff553a1`. | met | The verifier re-ran both checks and they agree with `ac1.txt`. The merge base is origin/main `29c5568`. |
| AC-2 | The new tests pass | The 3 new tests in the group "the steps of the scene screen are the way into the practices of the tiles (spec 186)" exist, compare expected values, and none is skipped or limited to one platform. | met | `ac2.txt` shows `381 skipped, 3 passed, 384 total` and no failure. When the verifier re-ran the file, all 384 passed. |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | `git diff --name-only origin/main...HEAD` lists only `src/App.tsx` and `src/App.test.tsx`. In the test diff, 26 `test(`/`it(`/`describe(` lines are removed and 23 added. App.test.tsx loses 458 lines and App.tsx loses 58. | met | The verifier re-ran the counts and they match `ac3.txt`. The 19 old/new names, the 6 removed tests, the removed group "no lone last character (spec 135)" and the new group with its 3 tests all match the spec's lists word for word. |
| AC-4 | The tests catch the listed breaks | Five one-line breaks, steps 2 to 6. `st` prints `1 1` for every step. The results are 17/367, 39/345, 1/383, 1/383 and 4/380, each out of 384, and the failing test names match the spec's lists. The final patch-id equals AC-1's. | met | `ac4.txt`. No `.bak/` is left, and `git status` shows only `.koba/evidence/186/`. |
| AC-5 | The checks pass, and the tests are 3 fewer | `.koba/verify.sh` passes (lint, type check, unit tests). Its `Tests:` line is 1020, against 1023 in `baseline.txt`, so 3 fewer. | met | `verify.log` shows `Tests: 1020 passed, 1020 total`. `baseline.txt` shows `Tests: 1023 passed, 1023 total` at main 29c5568, exit 0. `result.json` has ok true and exit_code 0. |

## Files touched

- Changed: `src/App.tsx`, `src/App.test.tsx`
- Changes not in the spec: no (the `src` diff has the same patch-id as the work-item patch, and no other file differs from origin/main)
- Changes to tests or verification settings: tests changed only as the spec lists (3 added, 6 removed, 19 renamed, 45 changed); `.koba/`, `package.json` and the lint/jest settings are unchanged, and no `.skip`, `.only`, `xit` or `xtest` was added

## Screenshots

None. The spec asks for no screenshot (E2E is off the gate).

## Verifier's findings

- Weak tests: "with none of the patterns of the scene on, its steps take every pattern on (spec 186, #752)" computes the expected 続きを言う opening with the app's own `selectContinue(entriesOf(onIds), () => 0)`, so that part of the expected value comes from the implementation. The 型をえらぶ part (`すべて` = `onIds.length`, no `scene-chat`) is independent, and break step 5 shows the test does fail when the fallback is missing. Minor.
- Points that could not be checked from the evidence: there is no evidence file of the run's own precondition check of "Before this spec" (`git fetch origin` cannot run in the sandbox; the local origin/main ref was used). The verifier checked the preconditions on origin/main (`29c5568`) itself: the four `grep -c` counts are `2`, `6`, `1`, `0`, and the committed `src` diff is exactly the patch.
- Conditional instructions in the spec: "if `git apply --check` fails, stop and write a record" — the condition held, so the fallback (record, re-made patch) did not apply, and no record is needed.
- Project testing rules: no conflict. No criterion asks for an E2E flow or a screenshot. The new tests do not press an element that the previous press removed. New tests take 310 ms, 30 ms and 69 ms; the slowest changed test ("… after the practice of a notice has ended … (spec 132)") takes 1315 ms; nothing reaches 2 s.

## Things for a human to check

- Spec 186 `human_check`: how home looks on an iPhone (375 x 812) without the four tiles — 練習する場面 followed by この7日間 (home may scroll: the owner, #730, 2026-12-28). There is no screenshot in the evidence, as the spec expects (E2E is off the gate).
- The spec's "Decisions for a human" are still open:
  - R-36 of `docs/requirements.md` and decision 011, item 7 still name the tiles; is "a line at the first press of each step that was a tile" the wording for R-36?
  - 型をえらぶ over all 37 patterns at once is gone (assistant's choice); acceptable, or should a scene-free 型をえらぶ (for example 「すべて見る」) come back?
  - Opening a step chooses that scene, which also moves 今日の練習 to that scene.
  - 続きを言う, 質問に答える and 3秒で言える？ take the patterns of one scene only (or every pattern on when none of the scene's is on).
  - Step buttons are not set to shrink to one line at large text sizes, as the tiles were (spec 135).
  - What counts as practised for a step opened from the scene screen is still the owner's decision (spec 177).

## Follow-ups

- `src/App.test.tsx`, "with none of the patterns of the scene on, its steps take every pattern on (spec 186, #752)": the expected 続きを言う opening comes from the app's `selectContinue`. Replace it with an opening written out from a known pattern that is still on, so the check does not depend on the code under test.
