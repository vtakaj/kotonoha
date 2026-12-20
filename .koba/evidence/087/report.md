# Evidence: spec 087 under each leaf count a one-line criterion, and a ？ that opens the rules

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-20T21:32:58Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The panel reads 言えた 1 / もうちょい 2 / まだ 3, each with its criterion line right under its count (body font, `textSoft`, 11, no `numberOfLines`); 復習する under the もうちょい line; the bar stays; all text themed | Test "each count has its criterion in one soft line under it, and nothing else is added". `src/App.tsx` diff (`dash.criterion = { ...type.soft, fontSize: 11 }`) | met | The test seeds the six cases from the criterion. `toEqual` checks the exact panel text, so nothing else can be present. It checks that each line shares its count's parent and sits at index +2, the style, that `numberOfLines`/`ellipsizeMode` are undefined, that 復習する comes after the もうちょい line, that the bar exists, and calls `expectEveryTextThemed()`. Re-run passed. |
| AC-2 | The ？ is a button labelled 葉の色の決まり, absolute top 0 / right 0, 44 × 44, centred; mark 28 × 28, radius 14, `card`, 2-point `line` border, 4-point bottom border; ？ heavy 15 `text`; panel style unchanged; no sheet before a press | Test "the ？ is a small raised button at the top right of the leaves panel, with a hit area of 44" | met | Every value in the criterion is asserted with `toMatchObject`. The test also checks that the button is the last child (after the bar), the panel's `card`/3/`line`/24 style, and that the sheet and its title are absent before a press. Passed. |
| AC-3 | The sheet comes after the footer and fills the screen (`flex-end`, modal, home hidden); shade; sheet styles; exact texts in order; title, rules, leaves, tags, order line and 閉じる styled as specified; all text themed | Test "the ？ opens the sheet 葉の色の決まり over home, with the three rules, the order of 練習する and 閉じる" | met | Checks tree order against `#tabbar`, the fill and `flex-end` style, `accessibilityViewIsModal`, and that `dash-leaves`/`tabbar` are hidden from default queries but found with `includeHiddenElements`. Checks the shade and sheet styles, the full ordered text list (word for word against change 3), the header at heavy 20, rule order, one decorative leaf of width 40 per rule, names at heavy 17, 7 ok tags and 2 ng tags with colour, border and radius plus text 12, the order line style, a secondary 閉じる outside the `RCTScrollView`, and that all text is themed. Passed. |
| AC-4 | Each example, read as results on Mon 29 Jun to Fri 3 Jul 2026, gives its rule's state by `leafState` | Test "the examples of the sheet are what the leaf rules make of them" | met | Reads the rendered tag text, maps weekdays to dates, and calls the real `leafState` (`src/leafState.ts:38`). Asserts exactly 4 examples. Expected values come from the rule each example sits under, not from the implementation. Passed. |
| AC-5 | The sheet shows the order line; 練習する shows new, missed, said on one day, turned and due, turned and not due in that order | Test "the order line follows the selection of 練習する" | met | Checks the exact `ORDER_LINE` inside `leaf-rules-order`, then plays 5 questions and asserts `['n-o-new','n-o-miss','n-o-one','n-o-due','n-o-fresh']`. Passed. |
| AC-6 | 閉じる, the shade and the Android back (handled, true) each close the sheet; then back on home is not handled | Test "the sheet closes with 閉じる, a press on the shade, and the Android back" | met | Each of the three paths closes the sheet and shows home and the tab bar again. The back returns `true` with the sheet open, then `false`. Every press fetches a fresh element (no unmounted-element trap). The `App.tsx` back handler checks `rulesOpen` first. Passed. |
| AC-7 | The ？, the sheet and the lines are not on the calendar, in practice or in the challenge | Test "the ？ and the criteria are only on home: not on the calendar, in practice or in the 3-second challenge" | met | Confirms the ？ is present on home, then on the calendar, in the challenge and in practice checks all five testIDs are absent, including hidden elements. Passed. |
| AC-8 | Existing tests change only in the listed `textsIn('dash-leaves')` lines | `git diff -U0 origin/main...HEAD -- src/App.test.tsx` | met | Three hunks: the two `textsIn('dash-leaves')` lines in "the dashboard", and the new describe at the end. |
| AC-9 | Nothing else changes | `git diff --name-only origin/main...HEAD` | met | Only `src/App.test.tsx`, `src/App.tsx` and `src/LeafRules.tsx`. The spec and work item are already on main (PR #364). |
| AC-10 | The checks pass | `.koba/evidence/087/verify.log`, `result.json`; checks re-run | met | Lint, type check and unit tests: 34 suites and 539 tests passed. `result.json` has `ok: true`, `exit_code: 0`, head `80602fe` matches HEAD. Re-run of lint, typecheck and the new describe (7 passed). |

## Files touched

- Added: `src/LeafRules.tsx`
- Changed: `src/App.tsx`, `src/App.test.tsx`
- Changes not in the spec: no
- Changes to tests or verification settings: no weakening. `.koba/verify.sh`, `.koba/config.json`, `package.json`, `tsconfig.json` and the oxlint settings are unchanged. The two existing `textsIn('dash-leaves')` assertions in "the dashboard" only got longer (three lines and ？ added), as the spec lists.

## Screenshots

None. The spec asks for none (E2E is off the gate).

## Verifier's findings

- Weak tests:
  - AC-3: the 15-point body style is asserted for the 言えた and まだ rule bodies but not the もうちょい one. The day-tag text is checked only for `fontSize: 12`; its colour is covered only through `expectEveryTextThemed()`. Minor gaps.
  - AC-5: the order line is checked as fixed text, and the selection order is checked on its own. Nothing ties the two together beyond both being correct today. That is all the criterion asks.
  - No test is skipped or runs only under a condition.
- Points that could not be checked from the evidence: how the lines and the sheet look on a device (see below).
- Conditional instructions in the spec: "This spec applies after the implementation of spec 085 (PR #361) is merged." The condition holds: `71c9969 Merge pull request #361` is on `origin/main`, and the merge base is `e40efbf`. No "if X cannot be done, do Y" instructions; the spec asks for no record.
- Conflicts with the project's testing rules: none (no E2E or screenshot asked for; no time-dependent assertion; no double press on a removed element; the changed existing test is named in the spec, as issue #174 requires).

## Things for a human to check

From the spec's `human_check`, on a device:

- Each criterion line fits on one line under its count on a 375-point-wide iPhone, with no wrap and nothing cut, and reads well.
- The ？ sits at the top right of the leaves panel and is easy to hit.
- The sheet 葉の色の決まり comes up over home with the dim shade, and its rules, day tags and order line read well.
- 閉じる, a tap on the shade, and the Android back each close the sheet.

## Follow-ups

- `src/App.test.tsx`, test "the ？ opens the sheet 葉の色の決まり over home…" (AC-3): it does not assert the 15-point body style of the もうちょい rule body or the text colour of the day tags. Add both so all three rule bodies and both tag kinds are pinned.
