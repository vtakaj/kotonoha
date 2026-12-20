---
id: 087
title: Home says under each leaf count when a phrase is 言えた, もうちょい or まだ, and a ？ opens the rules
status: done                 # draft / approved / done (only a human can set approved)
work_item: work-items/087-leaf-criteria.md
irreversible: []
issues: [342]
human_check: [the owner checks on a device that each of the three criterion lines fits on one line under its count on a 375-point-wide iPhone (no wrap, no cut) and reads well, that the ？ sits at the top right of the leaves panel and is easy to hit, that the sheet 葉の色の決まり comes up over home with the dim shade, that its rules, day tags and order line read well, and that 閉じる, a tap on the shade and the Android back close it]
---

## Purpose

The leaves panel of home shows how many phrases are 言えた, もうちょい and まだ, but not what makes a phrase one or the other (#342). The owner decided on #344 (★1, #5): the three counts stay on home with one line of criterion under each and no more information than that, and a 「？」 opens a sheet with the rules. The lines and the sheet follow the rules in `src/leafState.ts` (spec 083), not the older rules of the mock.

This spec applies after the implementation of spec 085 (PR #361) is merged: it changes the home that spec 085 leaves. It is independent of spec 086, which touches only the calendar screen.

## Scope

- In scope: `src/App.tsx`, `src/LeafRules.tsx` (new); `src/App.test.tsx`
- Out of scope: `src/leafState.ts` and `src/practiceSelection.ts` (the rules and the order are read, not changed), `src/dashboard.ts`, `src/Practice.tsx`, `src/Challenge.tsx`, `src/ui.tsx` and every other file under `src/`; the storage; `docs/`; `design/`; `e2e/`. Not in this spec: the raised and flat looks of the panels and buttons (089; the leaves panel keeps today's look), the target text above 練習する (088), the calendar (085, 086)

## The changes

1. **The criterion lines.** In the leaves panel (`dash-leaves`), each column gets one line under its count, before 復習する: testID `<count id>-criterion` (`dash-said-criterion`, `dash-almost-criterion`, `dash-not-yet-criterion`), body font, `textSoft`, size 11, with no `numberOfLines` (nothing is cut). The texts:
   - 言えた: 「2日以上つづけて」
   - もうちょい: 「1日だけ／やり直し」
   - まだ: 「はじめて／言えず」

   They are short so that each fits one line in a column of about 90 points (an iPhone 375 points wide); they hint at the rules, and the sheet (change 3) gives the exact rules of `leafState`: the latest run of 言えた on 2 days or more is 言えた; a run on 1 day, or a miss after the phrase had been 言えた, is もうちょい; never practised, or a miss before the phrase was ever 言えた, is まだ. The names, counts, 復習する and the leaves bar stay as they are.
2. **The ？ (`LeafRulesButton`, testID `leaf-rules-button`).** The last child of the leaves panel, a `Pressable` with role button and the label 「葉の色の決まり」, `position: 'absolute'`, `top: 0`, `right: 0`, 44 × 44 (the hit area), centring a mark (`leaf-rules-mark`) of 28 × 28, radius 14, `card` background, a 2-point `line` border and a 4-point bottom border, holding 「？」 heavy 15 in `text`. As `.help` of frame 1 of `design/home-nav.html`. A press opens the sheet.
3. **The sheet (`LeafRulesSheet`, testID `leaf-rules`).** Over home and its footer: an absolute view filling the screen, `justifyContent: 'flex-end'`, `accessibilityViewIsModal`; under the sheet a shade (`leaf-rules-shade`, a `Pressable` filling the screen, `text` at opacity 0.45). The sheet (`leaf-rules-sheet`): `card` background, top corners radius 28, padding 20 / 24 / 34, gap 12, at most 90% of the screen high, its content in a `ScrollView`. In order:
   - the title 「葉の色の決まり」, role header, heavy 20;
   - three rules (`leaf-rule-turned`, `leaf-rule-turning`, `leaf-rule-pale`), each a decorative leaf of 40, the name heavy 17, the rule body 15, and its examples (`leaf-rule-<state>-example`): 「例：」, day tags, and a note, soft 13. A day tag is 「<曜日> 言えた」 (`day-tag-ok`, `leafTurning`) or 「<曜日> 言えなかった」 (`day-tag-ng`, `sticker3`), size 12, a 1.5-point `line` border, radius 6.
     - 言えた: 「最後に「言えた」を続けて押した日が、2日以上ある」; 例：[月 言えた][水 言えた]
     - もうちょい: 「続けて「言えた」を押したのが、まだ1日だけ。または、言えたの葉になったあとで「言えなかった」を押した」; 例：[月 言えた][月 言えた] 「別の日にもう一度言えたら「言えた」」; 例：[月 言えた][水 言えた][金 言えなかった] 「また2日つづけて言えたら「言えた」」
     - まだ: 「まだ練習していない。または、言えたの葉になる前に「言えなかった」を押した」; 例：[月 言えた][火 言えなかった] 「言えなかったら、数え直し」
   - the order line (`leaf-rules-order`), soft 13 on `ground`, radius 14, padding 8 / 12: 「「練習する」は、はじめてのフレーズ → 最後に言えなかったフレーズ → もうちょい → 言えた の順に10問を出します。言えたは、また出す日が来たものが先です。」 (the groups of `selectPractice`: new, missed, turning, turned and due, turned and not due);
   - 「閉じる」, a secondary `Button`, outside the scrolling part.
4. **Closing.** 閉じる, a press on the shade, and the Android back close the sheet (the back handler of `App` closes it before anything else and returns true). With the sheet closed the back on home is left to the system, as today.
5. **Where.** The ？, the lines and the sheet are on home only: not on the calendar, in practice, or in the 3-second challenge.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | With one phrase in each case (turned; said on one day; turned then missed; said on one day then missed; new; missed only) the counts are 1 / 2 / 3, and the panel reads, in order, 言えた 1 「2日以上つづけて」, もうちょい 2 「1日だけ／やり直し」 復習する, まだ 3 「はじめて／言えず」, ？ and nothing else; each line is right under its count in its column, body font, `textSoft`, size 11, with no `numberOfLines`; 復習する is under the もうちょい line; the leaves bar stays; every text is themed | `src/App.test.tsx`, describe "the leaf criteria and the rules sheet": "each count has its criterion in one soft line under it, and nothing else is added" |
| AC-2 | The ？ is in the leaves panel, role button, label 葉の色の決まり, absolute at top 0 / right 0, 44 × 44, centred; its mark is 28 × 28, radius 14, `card`, 2-point `line` border, 4-point bottom border; 「？」 heavy 15 `text`; the panel keeps `card`, border 3 `line`, radius 24; no sheet before a press | same describe: "the ？ is a small raised button at the top right of the leaves panel, with a hit area of 44" |
| AC-3 | The ？ opens the sheet after the footer in the tree, filling the screen, `justifyContent: 'flex-end'`, `accessibilityViewIsModal`, home hidden from accessibility queries under it; the shade fills the screen with `text` at opacity 0.45; the sheet is `card` with top radii 28; its texts are, in order, exactly those of change 3; the title is a header, heavy 20 `text`; the rules come turned, turning, pale, with three leaves of 40 and names heavy 17; the ok tags are `leafTurning`, the ng tags `sticker3`, both size 12, border 1.5 `line`, radius 6; the order line is body `textSoft` 13 on `ground`, radius 14; 閉じる is a secondary button; every text is themed | same describe: "the ？ opens the sheet 葉の色の決まり over home, with the three rules, the order of 練習する and 閉じる" |
| AC-4 | Each example of the sheet, read as results on Monday 29 June to Friday 3 July 2026, gives the state of its rule by `leafState` | same describe: "the examples of the sheet are what the leaf rules make of them" |
| AC-5 | The sheet shows the order line of change 3; and 練習する with a new phrase, a missed one, one said on one day, a turned one due and a turned one not due shows them in that order | same describe: "the order line follows the selection of 練習する" |
| AC-6 | 閉じる, a press on the shade and the Android back (handled, true) each close the sheet and leave home; then the back on home is not handled | same describe: "the sheet closes with 閉じる, a press on the shade, and the Android back" |
| AC-7 | The ？, the sheet and the three lines are not on the calendar, in practice or in the 3-second challenge | same describe: "the ？ and the criteria are only on home: not on the calendar, in practice or in the 3-second challenge" |
| AC-8 | Existing tests change only where they list the texts of the leaves panel (listed below); every other existing test is unchanged and passes | `git diff -U0 origin/main...HEAD -- src/App.test.tsx`: outside the new describe, only the two `textsIn('dash-leaves')` lines of "the dashboard" change |
| AC-9 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/087-leaf-criteria.md`, `work-items/087-leaf-criteria.md`, and files under `.koba/evidence/087/` |
| AC-10 | The checks pass | `.koba/verify.sh` passes |

The existing test that changes (`src/App.test.tsx`), because the leaves panel now holds the three lines and the ？:

- "the dashboard": its two `expect(textsIn('dash-leaves')).toEqual([...])` get the three criterion lines (each after its count) and 「？」 at the end.

(A prototype on the implementation of spec 085 was tried before writing this spec: all 539 tests pass (532 there, 7 new), and typecheck and lint pass; the 7 new tests fail with `src/App.tsx` of spec 085.)

## Decisions for a human

- The criterion lines differ from the mock: 「2日以上つづけて」, 「1日だけ／やり直し」, 「はじめて／言えず」 instead of 「2日以上つづけて言えた」, 「言えたのは1日だけ」, 「はじめて／最後が言えなかった」. They are short so that each fits one line in a column of about 90 points (longer lines wrapped to 2–3 lines on a 375-point iPhone, against 「数字3つ＋基準1行まで」), and the sheet gives the exact rules. 「やり直し」 stands for a miss after 言えた, which is もうちょい since spec 083 (the mock predates it); 「言えず」 for a miss before 言えた. Are these words clear enough with the sheet behind them?
- The mock's まだ example ([月 言えた][水 言えた][金 言えなかった]) is もうちょい under spec 083; it is now the second example of もうちょい, and まだ has [月 言えた][火 言えなかった].
- The order line of the mock (「まだ → もうちょい → 言えた の順」) is not what `selectPractice` does (a missed もうちょい comes before a もうちょい said on one day, and a missed まだ after a new one); the line names the groups instead. A shorter line (「はじめて → 言えなかった → もうちょい → 言えた の順」) is a one-line change.
- The lines are 11 points as in the mock, smaller than any text of the app today (the footer labels are 12); the panel keeps today's sizes (names 14, counts 30) until 089.
- The sheet has no grab bar (the mock's grey bar), as it cannot be dragged; its colour is not in the palette either.
- 閉じる is a secondary button, as in the mock; the other 閉じる of the app are outline buttons.
- The sheet hides home from a screen reader while it is open (`accessibilityViewIsModal`); the shade has the label 閉じる but no role.
