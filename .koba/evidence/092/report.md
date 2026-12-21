# Evidence: spec 092 home is simpler

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json, with no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-21T12:58:46.291Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | No leaf on `today-card` or `last-said`; every dashboard leaf is in `dash-leaves` or `dash-gain-row`; the title, date, label and phrase are there | "home is simpler › on home, the leaves are only in the leaves panel…". It walks the whole tree, hidden elements included. It checks that every `leaf-mark` under `dashboard` is inside `dash-leaves` or `dash-gain-row`, that `today-card` and `last-said` hold 0 `leaf-mark`, and that the title, date, label 「今日言えた」 and target are present. The diff of `App.tsx` removes both `<Leaf>` elements | met | The verifier's re-run passed (583/583). `verify.log` shows 583 passed |
| AC-2 | `today-first` 36/42 `text` with no `numberOfLines`; `last-said-target` 20/26 on one line; the label is body 13/17 `textSoft`; every text is themed | "today's phrase is heavy 36…". It compares exact values: 36/42 heavy `text` with `numberOfLines` undefined; 20/26 heavy `text` with `numberOfLines` 1; label body 13/17 `textSoft`. It also calls `expectEveryTextThemed`. In `App.tsx`, `dash.todayFirst` and `dash.saidTarget` changed to match | met | Re-run passed |
| AC-3 | The lines are gone; `home-bottom` is a child of the root (padding top 80) right after `dashboard` with one child; the button is named 「10問 練習する」 with texts 「10問」 then 「練習する」, both heavy 18 `text`, after the icon | "there are no lines above 練習する…". It checks there is no `practice-target`, no 「オンのフレーズ集」 and no 「→」. It checks that the parent of `home-bottom` has `paddingTop: 80`, that the sibling before it is `dashboard`, and that `home-bottom` has one child. It runs `expectButton('10問 練習する','primary')` and checks that both texts are heavy 18 `text`, with 「10問」 before 「練習する」 | met | Re-run passed. The icon-order check is weak (see findings) |
| AC-4 | With 3 phrases on, the button shows 「3問」 and is enabled; pressing it gives 3 different phrases, then 「3フレーズ、口に出した！」 | "the count is the questions 練習する gives…". With three phrases on, it checks 「3問」 and the name 「3問 練習する」. It presses the button, finds 3 distinct `native-sentence` values, then 「3フレーズ、口に出した！」 | met | Re-run passed. The enabled check is weak (see findings) |
| AC-5 | With no phrase on: no button, no 「{n}問」, `home-bottom` empty. With phrases on: 「10問」 is on home and not on the calendar | "with no phrase on there is no button and no count…". With no phrase on: no 練習する, no `/^\d+問$/`, and `home-bottom` has 0 children. With phrases on, 「10問」 is on home and not on the calendar | met | Re-run passed |
| AC-6 | No 「の順」 on home; after ？, the only 「の順」 text is inside `leaf-rules-order` | "the order of 練習する is told only in the ？ sheet". There is no 「の順」 on home. After ？ there is exactly one, inside `leaf-rules-order`. `LeafRules.tsx` is unchanged | met | Re-run passed |
| AC-7 | `Button` `lead` is its own text between the icon and the label, with the label's style, gap 6; without an icon the two share a row; with no lead there is one text | Two tests in `src/ui.test.tsx`, describe "a lead before the label". They check that icon, lead and label share one parent row (gap 6, row direction) in that order, that the lead's style `toEqual` the label's (18, `palette.text`), and that the name is 「10問 練習する」. Without an icon there is one row with gap 6; with no lead there is exactly one Text. In `ui.tsx`, `styles.row` has gap 6 | met | Re-run passed |
| AC-8 | Existing tests change only as listed | The verifier read `git diff -U0 origin/main...HEAD` over `':(glob)src/**/*.test.ts*'` and `src/lookHelpers.testutil.ts`. Every hunk in `App.test.tsx` lies in a listed test, in the listed removals, or in the new describe at the end of the file. `expectButton` changed as described | met | One deviation from the wording: the new describe in `ui.test.tsx` was added after "a disabled button" (line 89), not at the end of the file. It is new code only and changes no existing test |
| AC-9 | The lines of 088 are gone from `App.tsx` | The `git grep` from the spec on `src/App.tsx` | met | No output (exit 1) |
| AC-10 | Nothing else changes | `git diff --name-only origin/main...HEAD` lists the 5 Scope files and `.koba/evidence/092/*` only. The spec and work item reached main through #386 | met | Command output |
| AC-11 | The checks pass | `verify.log` shows lint, type check and unit tests at 583/583 (after the merge of origin/main with spec 091). `result.json` has `ok: true` and head 94d2dd3, which is the current HEAD. The verifier re-ran lint (exit 0), typecheck (exit 0) and jest (583 passed) | met | Re-run and log |

## Files touched

- Changed: `src/App.tsx`, `src/ui.tsx`, `src/App.test.tsx`, `src/ui.test.tsx`, `src/lookHelpers.testutil.ts` (changed_files in result.json)
- Changes not in the spec: no. The merge commit a50719d brings in spec 091 from origin/main; it is not part of this spec's diff against the merge base (ec84ba1, which equals origin/main)
- Changes to tests or verification settings: tests yes, as the spec lists. The new `expectButton` looks the button up by role and name, checks that the texts inside it, joined, equal the name, and checks the colour of every text; at least as strict as before for labels with one text. Verification settings: no (`.koba/verify.sh`, `.koba/config.json`, `package.json`, the lint settings and `e2e/` are not changed; no `.skip`, `.only` or `xtest`)

## Screenshots

None (E2E is off the gate; no criterion asks for a screenshot).

## Verifier's findings

- Weak test, AC-3 (`src/App.test.tsx`, "home is simpler › there are no lines above 練習する…"): `expect(order.indexOf('#icon-play', from)).toBeLessThan(order.indexOf('10問', from))` still passes when the icon is missing, because the index is then -1. The order is checked strictly only in `src/ui.test.tsx`.
- Weak test, AC-4 (same describe, "the count is the questions 練習する gives…"): `button.props.accessibilityState?.disabled` is also falsy when `accessibilityState` is undefined. The press that starts practice is what actually shows the button is enabled.
- The listed test "what 練習する practises › the order line follows the selection of 練習する" now checks only the order of the questions, as the spec intends, but its name still refers to an order line that no longer exists.
- Conditional instructions in the spec: none apply to the implementation. "A follow-up issue is opened … when the implementation merges" is a step after the merge.
- Conflicts with the project's testing rules: none. No criterion asks for E2E or a screenshot; the spec names every existing test it changes (issue #174); the pathspec uses `':(glob)…'` (issue #171); no test presses an element twice after it unmounts.

## Things for a human to check

- On a 375 x 812 iPhone, check that home fits down to the bar of the leaves panel, with a short and a long 今日のひとこと目 (for example 「I'm going to...」 and 「Do you have a recommendation for...」).
- Check that the phrase reads better at 36, and that the last-said phrase at 20 is not cut more than before.
- Check that the head of the card and the 「今日言えた」 row look right without their leaf, and that 「▶ 10問 練習する」 reads as one label.
- After the merge, run `npm run e2e:ios`. Eight Maestro flows match 「練習する」. On iOS the button's accessibility label is probably 「10問 練習する」 (not verified), so these flows may stop matching, and `register` (`assertNotVisible`) could pass for the wrong reason.

## Follow-ups

- `src/App.test.tsx` "home is simpler › there are no lines above 練習する…": assert that `order.indexOf('#icon-play', from)` is at least 0 before comparing it with 「10問」, so a missing icon fails the test.
- `src/App.test.tsx` "home is simpler › the count is the questions 練習する gives…": assert `disabled` explicitly (for example `expect(button).toBeEnabled()`) instead of `accessibilityState?.disabled` being falsy.
- `src/App.test.tsx` "what 練習する practises › the order line follows the selection of 練習する": rename it, because it no longer checks an order line.
- `e2e/*.yaml` (attempts, default-set, hint, listen, look, paste, practice, register): run `npm run e2e:ios` and change the `練習する` matchers to 「.*練習する」 where needed, now that the button reads 「N問 練習する」.
