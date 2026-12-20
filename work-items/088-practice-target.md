# Work item 088: Above 練習する, what it practises: the count and the order

## Request

#341: home has 練習する but does not say what it practises. The proposal `design/home-nav.html` (#344) puts two lines above 練習する in frame 1 (`.target`): 「オンのフレーズ集の 65 フレーズから 10 問」 and 「まだ → もうちょい → 言えた の順に出る」, 13 points, soft, centred, the numbers heavy. The owner decided on #344 (#8): above 練習する, two lines, the count and the order.

## Decisions

1. This applies after the implementation of spec 085 is merged and does not depend on spec 086 (the calendar) or spec 087 (the leaves panel and its sheet).
2. The count is the number of phrases on (`onPhrases.length`) and the number of questions is `min(PRACTICE_SIZE, N)` (`PRACTICE_SIZE` is 10 today), what `selectPractice` gives; neither is fixed in the text.
3. The order line follows `selectPractice` as changed by spec 083, not the mock, which predates it: 「はじめて → 言えず → もうちょい → 言えた の順」 names its groups (new, missed, turning, turned) and fits one line of a 375-point iPhone at 13 points (about 285 of 327 points) (assistant's wording, open to the owner).
4. The lines are shown exactly when 練習する is (home, at least one phrase on), 4 points above it as in the mock.
5. The new code is a small `PracticeTarget` in `src/App.tsx`, next to the row of 練習する it describes.
