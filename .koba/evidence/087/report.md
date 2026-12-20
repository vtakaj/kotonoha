# Evidence: spec 087 under each leaf count a one-line criterion, and a ？ that opens the rules

- Verification: passed (exit code 0 of koba-verify)
- Verifier's verdict: pass
- Human approval: not required (`risk.human_review` is false in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-20T21:43:56Z

This run re-verifies the branch after origin/main (spec 086, PR #366) was merged into it. No code changed in this run.

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | The panel reads 言えた 1 / もうちょい 2 / まだ 3, each with its criterion line right under its count (body font, `textSoft`, 11, no `numberOfLines`); 復習する under the もうちょい line; the bar stays; all text themed | Test "each count has its criterion in one soft line under it, and nothing else is added" | met | The test seeds the six cases. It compares the exact `textsIn('dash-leaves')` list (counts 1 / 2 / 3, the three lines, 復習する, ？) and the tree order of count, line, review and bar. It also checks that each line is in its count's column right after it, the style (`fonts.body`, `textSoft`, 11), that `numberOfLines` and `ellipsizeMode` are undefined, that the bar is there, and calls `expectEveryTextThemed()`. Passed in the verifier's re-run; verify.log shows 551/551 passed |
| AC-2 | The ？ is a button labelled 葉の色の決まり, absolute top 0 / right 0, 44 × 44, centred; mark 28 × 28, radius 14, `card`, 2-point `line` border, 4-point bottom border; ？ heavy 15 `text`; panel style unchanged; no sheet before a press | Test "the ？ is a small raised button at the top right of the leaves panel, with a hit area of 44" | met | Looks the button up by role and label and checks the absolute 0/0 position, 44×44, centring, and that it is the last child of the panel after the bar. Checks the mark (28, 14, `card`, border 2/4 `line`), 「？」 heavy 15 `text`, the panel (card, 3, line, 24), and that there is no sheet before a press. Passed in the verifier's re-run |
| AC-3 | The sheet comes after the footer and fills the screen (`flex-end`, modal, home hidden); shade; sheet styles; exact texts in order; title, rules, leaves, tags, order line and 閉じる styled as specified; all text themed | Test "the ？ opens the sheet 葉の色の決まり over home, with the three rules, the order of 練習する and 閉じる" | met | Checks tree order after `#tabbar`; absolute fill with `flex-end`; `accessibilityViewIsModal`; home hidden (`queryByTestId('dash-leaves')` is null but found with `includeHiddenElements`); the shade's style; the sheet's style; the exact ordered text list; the header heavy 20; rule order; one decorative leaf of 40 per rule; names heavy 17; tags 7 ok / 2 ng with colours, border and radius, text 12; the order line's style; 閉じる as `secondary` and outside the ScrollView; themed. Passed in the verifier's re-run |
| AC-4 | Each example, read as results on Mon 29 Jun to Fri 3 Jul 2026, gives its rule's state by `leafState` | Test "the examples of the sheet are what the leaf rules make of them" | met | Reads the rendered tags of each example, maps them to dates from 29 June to 3 July 2026 and asserts `leafState(...)` equals the rule's state. It counts 4 examples. Passed in the verifier's re-run. The expected states come from the spec, not from the implementation |
| AC-5 | The sheet shows the order line; 練習する shows new, missed, said on one day, turned and due, turned and not due in that order | Test "the order line follows the selection of 練習する" | met | Checks the line's exact text in `leaf-rules-order`. Then runs 練習する with five phrases and asserts the order new, miss, one, due, fresh (`残り 5`). Passed in the verifier's re-run |
| AC-6 | 閉じる, the shade and the Android back (handled, true) each close the sheet; then back on home is not handled | Test "the sheet closes with 閉じる, a press on the shade, and the Android back" | met | Closes the sheet each of the three ways and checks it is gone and home and the footer are back. Back returns `true` while the sheet is open, then `false` on home. Passed in the verifier's re-run |
| AC-7 | The ？, the sheet and the lines are not on the calendar, in practice or in the challenge | Test "the ？ and the criteria are only on home: not on the calendar, in practice or in the 3-second challenge" | met | Checks that the ？ is on home. On the calendar, in the challenge and in practice it checks, with hidden elements included, that the ？, the sheet and the three lines are absent. Passed in the verifier's re-run |
| AC-8 | Existing tests change only in the listed `textsIn('dash-leaves')` lines | `git diff origin/main...HEAD -- src/App.test.tsx` | met | Outside the new describe, only the two `textsIn('dash-leaves')` lines of "the dashboard" change. Diff read |
| AC-9 | Nothing else changes | `git diff --name-only origin/main...HEAD` | met | Lists only `src/App.tsx`, `src/App.test.tsx`, `src/LeafRules.tsx` and `.koba/evidence/087/*`. The spec and work item are not in the diff because they reached main through PR #364. Diff read |
| AC-10 | The checks pass | `.koba/evidence/087/verify.log`, `result.json`; lint and typecheck re-run | met | verify.log shows lint, type check and unit tests passing (35 suites, 551 tests). result.json has `ok: true` at head `f66741e`, which is the current HEAD. The verifier re-ran lint and typecheck: both exit 0 |

## Files touched

- Added: `src/LeafRules.tsx`
- Changed: `src/App.tsx`, `src/App.test.tsx`
- Changes not in the spec: no. The only uncommitted change before this evidence was the refreshed `.koba/evidence/087/result.json` from the current run
- Changes to tests or verification settings: no weakening. Nothing changed in `.koba/verify.sh`, `.koba/config.json`, `.oxlintrc.json`, `package.json` or `tsconfig.json`. No existing assertion was removed. The two changed lines in "the dashboard" only add the new texts

## Screenshots

None. The spec asks for none (E2E is off the gate).

## Verifier's findings

- Weak tests:
  - AC-3: the style check for the rule bodies (body 15 `text`) covers only the 言えた and まだ bodies. The もうちょい body's style is not asserted, though its text is checked exactly.
  - AC-7: the test never opens the sheet and then leaves home. So the `tab === 'home' && !practising && !challenge` guard on `LeafRulesSheet` in `src/App.tsx` is not exercised, although the modal makes that path hard to reach.
- Points that could not be checked from the evidence: how the lines and the sheet look on a device (see below).
- Conditional instructions in the spec: "This spec applies after the implementation of spec 085 (PR #361) is merged". The condition holds, since PR #361 is merged on origin/main (71c9969). No fallback branch or record was required, and `.koba/log/` does not exist.
- Conflicts with the project's testing rules: none. No E2E flow or screenshot is asked for; time is fixed with `setNow(WEDNESDAY)`; no test presses a button whose first press removes it; `render` is awaited.

## Things for a human to check

From the spec's `human_check`, on a device:

- Each criterion line fits on one line under its count on a 375-point-wide iPhone, with no wrap and nothing cut, and reads well.
- The ？ sits at the top right of the leaves panel, is easy to hit, and does not crowd the まだ column's name.
- The sheet 葉の色の決まり comes up over home with the dim shade, and its rules, day tags and order line read well.
- 閉じる, a tap on the shade, and the Android back each close the sheet.

## Follow-ups

- In `src/App.test.tsx`, the test "the ？ opens the sheet 葉の色の決まり over home…" should also assert the もうちょい rule body's style (body 15 `text`). Today only the 言えた and まだ bodies are checked.
- The ？ is absolutely placed at top 0 / right 0 of `dash-leaves`, and no unit test checks whether it overlaps the まだ column's name or count. Check this on the device, and if it overlaps, add padding or a test in a later spec.
