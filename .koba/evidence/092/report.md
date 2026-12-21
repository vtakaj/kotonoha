# Evidence: spec 092 home is simpler

- Verification: passed (koba-verify exit code 0)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json, with no reasons)
- koba version: v0.11.0
- Date and time: 2026-12-21T12:53:15.690Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | No leaf on `today-card` or `last-said`; every dashboard leaf is in `dash-leaves` or `dash-gain-row`; the title, date, label and phrase are there | "home is simpler › on home, the leaves are only in the leaves panel…". It walks the full tree (hidden elements included) and expects zero `leaf-mark` in each of the card and the row. It checks the label is 「今日言えた」. `App.tsx` removes both `<Leaf>` | met | The test passed on re-run; `verify.log` shows 577 passed |
| AC-2 | `today-first` 36/42 `text` with no `numberOfLines`; `last-said-target` 20/26 on one line; the label is body 13/17 `textSoft`; every text is themed | "today's phrase is heavy 36…". It checks exact values and calls `expectEveryTextThemed`. The `dash.todayFirst` and `dash.saidTarget` styles changed to match | met | Passed on re-run |
| AC-3 | The lines are gone; `home-bottom` is a child of the root (padding top 80) right after `dashboard` with one child; the button is named 「10問 練習する」 with texts 「10問」 then 「練習する」, both heavy 18 `text`, after the icon | "there are no lines above 練習する…". It checks the parent's `paddingTop: 80`, that the previous sibling is `dashboard`, `expectButton('10問 練習する','primary')` and both text styles | met | Passed on re-run. Minor weakness in the icon-order check (see findings) |
| AC-4 | With 3 phrases on, the button shows 「3問」 and is enabled; pressing it gives 3 different phrases, then 「3フレーズ、口に出した！」 | "the count is the questions 練習する gives…". It checks 「3問」 and the button name, presses the button, collects 3 different `native-sentence` values, then finds the end text | met | Passed on re-run |
| AC-5 | With no phrase on: no button, no 「{n}問」, `home-bottom` empty. With phrases on: 「10問」 is on home and not on the calendar | "with no phrase on there is no button and no count…" | met | Passed on re-run |
| AC-6 | No 「の順」 on home; after ？, the only 「の順」 text is inside `leaf-rules-order` | "the order of 練習する is told only in the ？ sheet". `LeafRules.tsx` is unchanged | met | Passed on re-run |
| AC-7 | `Button` `lead` is its own text between the icon and the label, with the label's style, gap 6; without an icon the two share a row; with no lead there is one text | The two tests in `src/ui.test.tsx` "a lead before the label". They check order by child index, `toEqual` of the lead and label styles, size 18 and `palette.text`, row direction, gap 6, and one text without a lead. The `ui.tsx` diff matches | met | Passed on re-run |
| AC-8 | Existing tests change only as listed | `git diff -U0 main...HEAD` (main equals origin/main, 0d7a73d). Every hunk in `App.test.tsx` is in a listed test or in the new describe at the end of the file. `expectButton` changed as described | met | Wording gap only: the new `ui.test.tsx` describe sits after "a disabled button" (around line 89), not at the end of the file. It changes no existing test |
| AC-9 | The lines of 088 are gone from `App.tsx` | The `git grep` from the spec | met | No output (exit code 1) |
| AC-10 | Nothing else changes | `git diff --name-only origin/main...HEAD` | met | Only the 5 files in Scope |
| AC-11 | The checks pass | `verify.log`: lint, type check and unit tests, 577/577 passing. `result.json`: `ok: true`, head 4ac2e4e (equal to HEAD), no uncommitted files. Lint and type check re-run clean | met | E2E skipped, as the project's rule takes E2E off the gate |

## Files touched

- Changed: `src/App.tsx`, `src/ui.tsx`, `src/App.test.tsx`, `src/ui.test.tsx`, `src/lookHelpers.testutil.ts`
- Changes not in the spec: no
- Changes to tests or verification settings: tests yes, as the spec lists (three tests removed as named in the spec and replaced by AC-3 to AC-5; `expectButton` now looks the button up by role and name and checks the colour of every text in its label, at least as strict as before). Verification settings: no (`.koba/`, `package.json`, the lint config, Jest and `e2e/` are untouched; no `.skip` or `.only`)

## Screenshots

None (E2E is off the gate; no criterion asks for a screenshot).

## Verifier's findings

- Weak test, AC-3 icon order: `expect(order.indexOf('#icon-play', from)).toBeLessThan(order.indexOf('10問', from))` in `src/App.test.tsx` would still pass if `#icon-play` were missing, because the missing index is -1. The `ui.test.tsx` lead test checks the order strictly, and "練習する in the middle" checks that the icon is in the button.
- Weak test, AC-4 "enabled": `button.props.accessibilityState?.disabled` is falsy when `accessibilityState` is undefined, so this check proves little. The press that starts practice is the real evidence.
- "the order line follows the selection of 練習する" (in "what 練習する practises") now checks only the order of the questions; its name still talks about an "order line", which no longer exists on home. The spec intended this change.
- Conditional instructions in the spec: none apply to the implementation. "A follow-up issue is opened … when the implementation merges" is a step after the merge.
- Conflicts with the project's testing rules: none. No criterion asks for E2E or a screenshot; the spec names every existing test it changes (issue #174).

## Things for a human to check

- Fit on one screen: on a 375 x 812 iPhone, home still fits down to the bar of the leaves panel, with both a short and a long 今日のひとこと目 (for example 「I'm going to...」 and 「Do you have a recommendation for...」).
- Readability: the phrase at size 36 reads more easily, and the last-said phrase at 20 is not cut more than before.
- Look: the head of the card and the last-said row look right without their leaf, and 「▶ 10問 練習する」 reads as one label.
- E2E after the merge: run `npm run e2e:ios`. Eight Maestro flows match 「練習する」 and may no longer match now that the button reads 「10問 練習する」; `register` (`assertNotVisible`) could pass for the wrong reason. Unverified.

## Follow-ups

- `src/App.test.tsx` "home is simpler › there are no lines above 練習する…": assert that `order.indexOf('#icon-play', from)` is at least 0 before comparing it with 「10問」, so a missing icon fails the test.
- `src/App.test.tsx` "home is simpler › the count is the questions 練習する gives…": the enabled check passes when `accessibilityState` is undefined; assert `disabled` explicitly or drop the check.
- `src/App.test.tsx` "what 練習する practises › the order line follows the selection of 練習する": rename it, since it no longer checks an order line on home.
- `e2e/*.yaml` (attempts, default-set, hint, listen, look, paste, practice, register): run `npm run e2e:ios` and change `練習する` matchers to 「.*練習する」 where needed, now that the button reads 「10問 練習する」.
