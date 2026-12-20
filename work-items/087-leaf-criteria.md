# Work item 087: The criteria of 言えた, もうちょい and まだ on home, and a ？ that opens the rules

## Request

#342: home shows how many phrases are 言えた, もうちょい and まだ, but not what makes a phrase one or the other. The proposal `design/home-nav.html` (#344) puts one line of criterion under each count (frame 1) and a 「？」 that opens a sheet with the rules, examples and the order of 練習する (frame 2). The owner decided on #344 (2026-12-20): the three counts stay on home, 「数字3つ＋基準1行までで、情報量は増やさないでください」 (★1), and the criteria are shown both as one line under each count and as a 「？」 sheet (#5).

## Decisions

1. This applies after the implementation of spec 085 is merged and does not depend on spec 086 (the calendar only).
2. The sheet follows `src/leafState.ts` as changed by spec 083, not the mock, which predates it: a miss after 言えた gives もうちょい, not まだ. The lines under the counts are short (「2日以上つづけて」, 「1日だけ／やり直し」, 「はじめて／言えず」, 11 points) so that each fits one line in a column of about 90 points on a 375-point iPhone, as ★1 asks; the longer, exact lines of the first prototype wrapped to 2–3 lines. The sheet gives the exact rules (assistant's wording, open to the owner).
3. The order line of the sheet names the groups of `selectPractice` (new, missed, turning, turned and due first) instead of the mock's まだ → もうちょい → 言えた, which is not the order since spec 083 (assistant's wording).
4. The ？ is a small raised mark (2-point edge, 4-point bottom edge) in a 44-point hit area at the top right of the leaves panel, as in the mock; the panel itself keeps today's look until 089.
5. The sheet is a bottom sheet over home with a dim shade, closed by 閉じる, the shade and the Android back, as the set sheet of spec 049 is; it has no grab bar.
6. The new code is in `src/LeafRules.tsx` (the lines, the ？ and the sheet), so `App.tsx` only places them and keeps the sheet's state.
