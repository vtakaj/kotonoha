# Evidence: spec 191 the soft text in the Secondary Text colour

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-29T12:32:56Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | Whether the branch's change is exactly the patch | met | `git apply --check -R work-items/191-secondary-text.patch` succeeded. `git diff origin/main...HEAD -- src \| git patch-id --stable` and `git patch-id --stable < work-items/191-secondary-text.patch` both print `231c29ec63f4f71368f9ade9511794313359032b`, the id the spec names. Step 7 in `ac4.txt` records the same id. The merge base is `15c0f13` (origin/main), which is also HEAD~1. |
| AC-2 | The new tests pass | Whether the 3 new tests pass | met | `ac2.txt` holds `Tests: 4 skipped, 3 passed, 7 total` and no `failed`. The 4 skipped are the other tests in the same file, left out by `-t`. The three tests compare exact values: `palette.textSoft` is `'#7D887F'` and equals `colors.secondaryText`; the ratios are `{ground: 3.43, card: 3.68, flat: 3.13}`; leafPale is 2.9 and the stickers are 2.73, 2.64, 2.42, 2.55 and 2.45. The verifier re-ran both changed test files: all 14 tests pass. |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | Which files changed, and how many test lines were removed or added | met | `git diff --name-only origin/main...HEAD` lists only the 4 `src` files in Scope (the spec and work-item files were already merged in #784). The test-declaration counts are `-` 4 and `+` 8. The removed-line counts are 4, 4, 2 and 10, as the spec says. |
| AC-4 | The tests catch the listed breaks | Whether the tests catch each break in "Breaking the app" | met | `ac4.txt` records `1 1` from `st` for steps 2–6. Step 2, 5 failed / 1046 passed; step 3, 7 / 1044; step 4, 4 / 1047; step 5, 1 / 1050; step 5b, 1 failed / 3 passed of 4, where the old scan passes with the hex in a template literal; step 6, 4 / 1047. The `FAIL <file>` lines and test names are the ones listed. Step 7's patch id equals AC-1's. `git status` shows no `.bak/` and no tracked changes. |
| AC-5 | The checks pass, and the tests are 3 more | Whether verify passes with 3 more tests | met | `verify.log` shows lint, type check and unit tests passing, with `Tests: 1051 passed, 1051 total`. `baseline.txt` (koba-run's run at main `15c0f13`, exit 0) shows `Tests: 1048 passed, 1048 total`: exactly 3 more. `result.json` has `ok: true` and exit code 0. |

## Files touched

- Changed: `src/design-system/tokens/colors.test.ts`, `src/design-system/tokens/colors.ts`, `src/theme.test.ts`, `src/theme.ts`
- Changes not in the spec: no
- Changes to tests or verification settings: yes, as the spec lists. `.koba/verify.sh`, `.koba/config.json` and the lint settings are unchanged. In `src/theme.test.ts`, the spec 148 test no longer checks the `textSoft` pairs against 4.5:1 and the pinned 6.09 is gone; the new tests in `colors.test.ts` cover these pairs with pinned ratios. The token scan now matches more than before (step 5 / 5b shows the difference). The verifier found nothing that weakens verification.

## Screenshots

None: E2E is off the gate (owner's decision of 2026-12-13), and no criterion asks for a screenshot.

## Verifier's findings

- Weak tests: "secondary text on the coloured fills … 3.26 or more on a tag" checks only that the lowest tag ratio is at least 3.26. It does not pin the per-sticker values (3.26 to 3.37 in the spec's table). This matches the wording "3.26 or more", so it does not block.
- Conditional instructions in the spec: "Before this spec" (stop and record if specs 188–190 are not merged or `git apply --check` fails). The evidence does not keep the output of these checks; the verifier checked origin/main: `typography.ts` exists, the `secondaryText` line count is 1, the `textSoft: '#5C574E'` count is 1, `spec 191` appears in 0 files. The patch id matches, so the patch was applied unchanged. The "apply" branch was taken, and no record was needed.
- Conflicts with the project's testing rules: none. Step 4 and step 6 also fail an `App.test.tsx` test, but those are existing tests, only re-run. Per-test times are at most 12 ms.
- Wording: the spec says "No file of src writes `#5C574E` any more". The test excludes test files, and `colors.test.ts` itself contains `#5C574E` as a sample and in a test name. The test follows the spec's changes ("gone from src" for app sources); a literal reading of the sentence would not hold.

## Things for a human to check

The change turns all soft text in the app (the `textSoft` role) from the warm grey `#5C574E` to the paler green-grey `#7D887F` (Secondary Text of #769). No screenshot was taken, because E2E is off the gate.

- The look of the soft text on an iPhone (375 x 812) in `#7D887F`: the notes and messages of the settings, the phrase sets, the editors and the licence screen; on home the minutes, 今週, the gloss of today's first words, the line and chevron of each scene card; the calendar's weekdays, key and future days; the hint lines' 閉じる, 残り N in practice, the step lines of a scene; the inactive labels and icons of the bottom bar; the gear at the top of home; the placeholders of the set editor; the label of an outline button (外す and the like).
- The soft text on the coloured fills, under 3:1: the line and chevron of the chosen scene card on home (leafPale, 2.90:1), and on the sticker colours the count and chevron of a set that is on and the answer, 「タップで答え」 and the count of a phrase card (2.42 to 2.73:1). Acceptable, or a later spec?
- The spec's open decisions: whether 3:1 is the floor the owner wants written down; the flat face at 3.13:1; the bottom bar's inactive tabs taking the paler colour; the role keeping the name `textSoft`.
- #773 stays open for its second point (file names in spec 188's evidence), and #769 stays open.

## Follow-ups

- `src/design-system/tokens/colors.test.ts`, the spec 191 test "… 3.26 or more on a tag": it checks only the lowest ratio. Pin each sticker's tag ratio (3.26–3.37), as the leafPale and sticker ratios are pinned, so that a change to the tag layer shows.
