# Evidence: spec 192 the Button of the design system

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: human_review false, no reasons)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-29T13:30:55Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/192-button.patch` succeeds; `git diff origin/main...HEAD -- src \| git patch-id --stable` and `git patch-id --stable < work-items/192-button.patch` both give `2effb4711701e3ad69d9ad2b7f1f09046e27cb64`, the id the spec names | met | Verifier re-ran both commands; the last line of `ac4.txt` records the same id |
| AC-2 | The new tests pass | `ac2.txt` holds `Tests: 5 passed, 5 total`, no `●` lines, no `failed`; the 5 tests exist under the named group and compare expected values | met | `ac2.txt`, verifier's own re-run (5 passed) |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | `git diff --name-only` lists only the 17 src files of Scope (spec, work item and patch are already on main at f661a33); removed test/it/describe lines 4, added 10; removed lines per file: ui.tsx 81, App.test.tsx 14, ui.test.tsx 9, Practice.test.tsx 7, lookHelpers.testutil.ts 6, typography.test.ts 3, radiusAndLines.test.ts 2, theme.ts 2, each of the seven screens 1, the two new files 0 | met | Verifier re-ran every command |
| AC-4 | The tests catch the seven breaks | Every step's `st` prints `1 1`; `Tests:` lines 43/1013, 2/1054, 36/1020, 1/1055, 2/1054, 17/1039, 11/1045 failed/passed of 1056; FAIL files and names match the spec's lists; patch id after the breaks equals AC-1's; no `.bak/` left | met | `ac4.txt`, `git status --ignored` |
| AC-5 | The checks pass, and the tests are 5 more | `verify.log` ends with `Tests: 1056 passed, 1056 total`; `baseline.txt` (koba-run, main 0e26f4d, exit 0) ends with `Tests: 1051 passed, 1051 total`; `result.json` ok, exit 0, HEAD cd980bb, nothing uncommitted | met | `verify.log`, `baseline.txt`, `result.json` |

## Files touched

- Added: `src/design-system/components/Button.tsx`, `src/design-system/components/Button.test.tsx`
- Changed: `src/ui.tsx`, `src/theme.ts`, `src/lookHelpers.testutil.ts`, `src/App.tsx`, `src/Challenge.tsx`, `src/ContinueIt.tsx`, `src/PhraseSets.tsx`, `src/Practice.tsx`, `src/SceneSay.tsx`, `src/SetContents.tsx`, `src/App.test.tsx`, `src/Practice.test.tsx`, `src/ui.test.tsx`, `src/radiusAndLines.test.ts`, `src/design-system/tokens/typography.test.ts`
- Deleted: none
- Changes not in the spec: no (the diff equals the patch, same patch-id)
- Changes to tests or verification settings: tests changed only as the spec lists; `.koba/verify.sh`, `.koba/config.json`, `package.json` and lint settings unchanged. `expectButton` / `expectOneFlatLook` accept the Button look through `isButtonLook` with values written out (16, 2, `palette.accent`); the typography exception list is now empty (stricter); the radius exception is limited to `radius.button` in `Button.tsx`

## Screenshots

None (E2E is off the gate; the spec asks for no screenshot).

## Verifier's findings

- Weak tests: the tests in `Button.test.tsx` compare against the tokens (`colors.primary`, `spacing.sm`, `typography.size.body`), not the literal values (#245B43, 8, 15). This is intended, since the criterion is "drawn from the tokens"; the literals are pinned in `colors.test.ts`, `spacingAndRadius.test.ts` and `isButtonLook` (16 and 2 written out). Not blocking.
- Points that could not be checked from the evidence: the look on a device; the app was not run on a device or simulator.
- Conditional instructions in the spec: "Before this spec" (stop and record if specs 188 to 191 are not merged or `git apply --check` fails). The conditions held on origin/main (`textSoft` grep 1, `button: 16` grep 1, `Button.tsx` absent, `git grep 'spec 192'` 0 files); the patch was applied unchanged (matching patch-id, not hand-edited, not `--3way`); no record was required. `git fetch origin` could not run in the sandbox; the local origin/main was used.
- Minor wording mismatch: Scope says the screen imports change "one line each"; `src/Challenge.tsx` replaces 1 line with 2 (`Button` and `PracticeMiddle` now come from two files). This is what the patch does, and AC-3 counts removed lines only (1).
- Conflicts with the project's testing rules: none. Every new or changed test takes 97 ms or less.

## Things for a human to check

- The look of the buttons on an iPhone (375 x 812): corners of 16 in place of round ends on every button; 練習を始める on today's card (and もう少し練習する once done) with its chevron 12 from the end; 言えた and 言えなかった side by side in practice, 続きを言う, 場面で言う and 出だしチャレンジ (one shape, deep green and white); the top row's やめる with the door, 例を見る and 聞く in the deep green; the registration, paste and edit screens (登録, まとめて足す, 外す, 保存, このフレーズを消す), the delete dialogs and the set editor. The app was not run on a device or simulator: only unit tests back this.
- The labels of the secondary and outline buttons in the deep green #245B43 (were the text colour #26342D and the soft #7D887F), and the outline label at 15 (was 16).
- The spec's decisions for a human: the 2-point border width (or 1 / 1.5), the green on the quiet outline buttons, and no → arrow on primary buttons.

## Follow-ups

None.
