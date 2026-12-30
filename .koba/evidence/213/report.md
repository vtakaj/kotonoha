# Evidence: spec 213 v2 light colours

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (risk in result.json: `human_review: false`, no reasons)
- koba version: v0.11.0-30-gd0edfb5
- Date and time: 2026-12-30T15:06:48Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/213-v2-light-colours.patch` succeeded. `git diff origin/main...HEAD -- src \| git patch-id --stable` and `git patch-id --stable < work-items/213-v2-light-colours.patch` both print `09f5c8d6225a559372be0ecdd0329fdec54ce0a4` | met | Re-run by the verifier. The same id is at the end of `.koba/evidence/213/ac4.txt`. The merge base equals `origin/main` (`d4aae47`) |
| AC-2 | The tokens are the light colours of #847, and the contrasts hold | `ac2.txt` holds `Tests: 14 passed, 14 total` and no `●` failure lines. The tests compare exact values: `toEqual` on the eight tokens (`accent` gone, `success` #15803D), exact ratios 17.85, 17.06, 6.7, 4.76 and 4.55, a `>= 4.5` loop over text, secondaryText and primary on background and surface, and 3:1 parts pinned as `[[6.7,6.41],[5.02,4.79],[17.85,17.06]]` | met | `.koba/evidence/213/ac2.txt`; diff of `src/design-system/tokens/colors.test.ts` and `src/theme.test.ts` |
| AC-3 | Only the files in Scope change, and the existing tests change only as listed | `git diff --name-only origin/main...HEAD` lists the same 18 files that `git apply --numstat` lists for the patch (`cmp` reports no difference). `app.json` and `docs/` are not in it. The `^-` and `^+` test/it/describe counts are 15 and 15. The 15 renamed names match the spec's table word for word. The 9 changed tests that keep their names match the spec's list | met | Re-run by the verifier. `git status`: only `.koba/evidence/213/` is untracked |
| AC-4 | The tests catch the six breaks | `st` printed `1 1` in every step. Steps 2, 3, 4, 6 and 7 give 8, 24, 1, 30 and 1 failures, each with the test names the spec lists (per file: step 3 App 9, Practice 6, three files with 1 each; step 6 App 18, Practice 6, ui 2, three files with 1 each, Button 1). Step 5 failed 3 on its first run and 2 on its rerun; the rerun matches the spec. The patch id after the steps matches AC-1, and `.bak/` is gone | met (see "Things for a human to check") | `.koba/evidence/213/ac4.txt` |
| AC-5 | The checks pass, and the number of tests is the same | In `verify.log`, lint, type check and unit tests ran and `Tests: 1050 passed, 1050 total`. `baseline.txt` (main `d4aae47`, exit 0) has `Tests: 1050 passed, 1050 total`. `result.json` has `ok: true`, `exit_code: 0`, head `6a9fe5d` and nothing uncommitted | met | `.koba/evidence/213/verify.log`, `baseline.txt`, `result.json` |

## Files touched

- Changed (18): `src/App.tsx`, `src/App.test.tsx`, `src/Celebration.tsx`, `src/LeafBuddy.tsx`, `src/LeafBuddy.test.tsx`, `src/PraiseMark.tsx`, `src/PraiseMark.test.tsx`, `src/appConfig.test.ts`, `src/theme.ts`, `src/theme.test.ts`, `src/design-system/components/Button.tsx`, `src/design-system/components/Button.test.tsx`, `src/design-system/components/PhraseCard.tsx`, `src/design-system/components/PhraseCard.test.tsx`, `src/design-system/components/ProgressBar.tsx`, `src/design-system/components/ProgressBar.test.tsx`, `src/design-system/tokens/colors.ts`, `src/design-system/tokens/colors.test.ts`. None added or deleted
- Changes not in the spec: no. The commit `6a9fe5d` is exactly the patch, by patch-id and by file list
- Changes to tests or verification settings: tests yes, as the spec lists (15 renamed, 9 changed without a rename; none added, removed or skipped). Verification settings no: `.koba/`, `package.json` (jest config) and the lint and type-check settings are not changed

## Screenshots

None. E2E is off the gate and no criterion asks for a screenshot.

## Verifier's findings

- Weak tests: none blocking.
  - `src/theme.test.ts` "the ground is white, the accent a deep blue…" checks the accent only by its hue and `luminance < 0.15`. The exact value is pinned elsewhere, by `toEqual` in "the all-season palette…" and in `colors.test.ts`, so the gap is covered.
  - `src/Celebration.tsx` (leaves of a burst on `leafDeep`) has no break step in AC-4. It is still covered, by `src/PraiseMark.test.tsx` "the fireworks are small leaves…" (`kinds.leaf.filter((c) => c === palette.leafDeep)).toHaveLength(8)`) and by the shared `ALLOWED` list.
- Changes that weaken verification: none. Some assertions got stricter (the soft-text ratio is now `>= 4.5` where it was `< 4.5`; exact 3:1 part ratios and a border ratio were added; `theme.test.ts` pins `palette.ground` to `'#FFFFFF'`). One floor moved: the gold's "at least 2:1" check is now taken against the ground (2.08) instead of the card (1.99); the spec sets out this change and gives the reason.
- Points that could not be checked from the evidence: the spec's precondition checks (`grep -c` on the v1.0 primary, `git grep 'spec 213'` printing 0) were not written to a file; their outcome follows from the patch applying cleanly.
- Conditional instructions in the spec:
  - "If `git apply --check` fails, stop and write a record…": the success branch was taken. The evidence is the patch-id match and the reverse `--check` passing on HEAD. `.koba/log/` does not exist, which is right because no fallback was taken.
  - The spec says the patch was made on `a51d8ac`, but the branch sits on `d4aae47` (spec 213's own merge, #851). It still applied with the identical patch-id, so the instruction to rewrite the id and counts was not triggered.
- Conflicts with the project's testing rules: none. The spec names every existing test it changes, as issue #174 asks. The slowest changed test is `src/PraiseMark.test.tsx` "the fireworks are small leaves…" at 820 ms; all others take 125 ms or less.

## Things for a human to check

- **The look of the v2 light colours on an iPhone (375 x 812)** (spec `human_check`): home, a scene, practice, the calendar, フレーズ集 and the settings, with a white ground, cards and the faces of what is tapped a hair greyer (#F8FAFC) with no line, the panels that are only shown (hints, steps, examples, the hero with no photo, the tracks) pale blue (#EFF6FF), text and the 2-point border of what is tapped blue-black (#0F172A), the soft text cool grey (#64748B), and 練習する, the other primary buttons, the progress bars and today on the calendar blue (#1D4ED8). Can the cards be told from the white ground without a line? No device or screenshot evidence exists, as E2E is off the gate.
- **What keeps the v1.0 colours for now** (spec `human_check`): the leaf mark at the top right of today's card once done, the leaf character and the fireworks of the end screen (deep green, pale green, gold), the calendar levels and the week circles (greens), the chosen scene card (pale green), the switches, the five sticker colours and the teal of the pattern words. Is the mix of the blue with these greens acceptable until their own specs?
- **The spec's "Decisions for a human"**: a Border hairline on cards or not; soft text on the pale blue panels at 4.37:1 (under 4.5:1); the leaf on `leafDeep` and gold until its retirement; the states keeping the v1.0 greens.
- **AC-4 step 5 did not match the spec on its first run.** It gave 3 failures, not 2. The extra one was `src/App.test.tsx` "a phrase that could not be said has no count of 言えた". That test asserts no colour (`queryByTestId('said-count')`, texts) and passed when the same break was run again. The rerun matches the spec, so AC-4 counts as met, but on the rerun only. The cause of the first failure was not recorded; a time limit under full-suite load is a guess and is not confirmed. That test takes 246 ms when its file runs alone; `App.test.tsx` takes 32 to 47 s per file in the full suite.

## Follow-ups

- `src/App.test.tsx` "a phrase that could not be said has no count of 言えた" failed once in a full jest run on spec 213's AC-4 step 5 (`.koba/evidence/213/ac4.txt`) and passed on the rerun with the same break. Find out why it is flaky (a time limit under load is suspected but not confirmed) and make it stable.
