# Evidence: spec 179 the TODAY'S PRACTICE card

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk.human_review is false in result.json)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-28T06:05:00Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/179-today-practice-card.patch` succeeds. `git diff origin/main...HEAD -- src \| git patch-id --stable` and `git patch-id --stable < patch` both print `f12deb72cb74e346bb83d1fa9f6d97caf2cc2a6b`, the id the spec gives. `origin/main` = `main` = HEAD~1 = 3f1f651 | met | The verifier's own run. The same id is also the last line of `ac4.txt` |
| AC-2 | The new tests pass | `ac2.txt` reads `Tests: 366 skipped, 5 passed, 371 total`, with no `failed` and no `●` lines. The verifier re-ran it and got the same result. The 5 tests of "the card of 今日の練習 (spec 179)" have the names the spec lists and compare against concrete values | met | `ac2.txt`, plus the verifier's re-run |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | `git diff --name-only` prints only `src/App.test.tsx`, `src/App.tsx` and `src/ui.tsx`. The spec, work item and patch are already in main through PR #744. One `test(` line is removed (the renamed "heavy 36 …"). 190 lines are removed in all, and the pipeline prints `62`. All 62 lines concern `today-date`, `today-plan`, `icon-play`, the 36/42 and 18 sizes, 今日のひとこと目, `monthDay` and the unused `after` | met | The verifier's own run. The spec names no evidence file for AC-3 |
| AC-4 | The tests catch the listed breaks | `ac4.txt` has all 9 breaks. `st` prints `1 1` for each, and `3 3` at step 6. Every run has 371 tests. The failure counts are 1, 1, 1, 1, 4, 6, 94, 1 and 1, and the failing test names match the spec (step 8 is checked by its count of 94). The final patch id matches AC-1, and `git status` shows nothing outside `.koba` | met | `ac4.txt` |
| AC-5 | The checks pass, and the tests are 5 more | `verify.log`: lint, type check and unit tests pass, `Tests: 1005 passed, 1005 total`. `baseline.txt`: `Tests: 1000 passed, 1000 total`. `result.json`: `ok: true`, exit code 0 | met | `verify.log`, `baseline.txt`, `result.json` |

## Files touched

- `src/App.test.tsx`, `src/App.tsx`, `src/ui.tsx` (changed)
- Changes not in the spec: no. The `src` diff has the same patch id as the work item's patch
- Changes to tests or verification settings: no change to verification settings (`.koba/`, `package.json`, lint and jest settings are unchanged). The test changes are the ones the spec lists. One test is renamed, as the spec asks, and none is skipped or removed

## Screenshots

None (E2E is off the gate, and the spec asks for no screenshot).

## Verifier's findings

- Weak test: in "with fewer phrases on than ten, the title counts the sentences 練習を始める runs, …", the expected minutes come from the implementation's own formula, `Math.max(1, Math.round((on * 3) / PRACTICE_SIZE))`, not from fixed numbers. The spec's examples ("2 for 5, 1 for 2") are never checked. The test still catches the "always 3" break (AC-4 step 3), so this does not block.
- Conditional instruction "If `git apply --check` fails, stop and write a record": the patch applied. The `src` diff has patch id `f12deb72…` and the reverse check succeeds, so the success branch was taken and no record was needed. The output of the four pre-checks is not in the evidence folder.
- No conflict with the project's testing rules: no E2E or screenshot is asked for, no double press after the button is removed, the glob pathspec is used, and the spec names every changed test. The new tests took 13 to 134 ms each.

## Things for a human to check

- The look of the card of 今日の練習 on an iPhone (375 x 812). Check the head: TODAY'S PRACTICE, 今日の10問, 約3分で練習できます, and 今週は N日 続いています with its thin line. Check the scene and step pills beside the drawn picture, and 練習を始める with its chevron. Also check that home still fits on one screen (spec 136). Jest cannot measure any of this.
- The wording: 練習を始める (this goes against decision 011, item 7), 今週は N日 続いています (the count is days with a try, not days in a row), and the English label TODAY'S PRACTICE. The spec's "Decisions for a human" has the open questions.
- The E2E flows `e2e/attempts.yaml`, `default-set.yaml`, `hint.yaml`, `listen.yaml`, `look.yaml` and `practice.yaml` still use 練習する and 今日のひとこと目, so they will fail when run by hand. The spec leaves them on purpose for a follow-up.

## Follow-ups

- `src/App.test.tsx`, "with fewer phrases on than ten, the title counts the sentences 練習を始める runs, …": the expected minutes copy the implementation's formula. Pin literal values instead (for example 5 sentences gives 約2分, 2 sentences gives 約1分), as the spec gives them.
