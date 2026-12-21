# Work item 092: Home is simpler - no decorative leaves, a bigger phrase, and the count on 練習する

## Request

#383: home carries more than it needs. The leaves on 今日のひとこと目 (the head of the card) and on 「今日言えた」 (the row under it) are decoration; a leaf should only mean a state (言えた, もうちょい, まだ). The two lines above 練習する (spec 088, 「オンのフレーズ集の N フレーズから M 問」 and 「はじめて → 言えず → もうちょい → 言えた の順」) take two rows. Background: #341 (why the lines were added), #253 (why the leaves were placed).

## Decisions

1. The two leaves go; the space makes the phrase bigger: today's phrase 28 → 36 (the size of the first words in the 3-second challenge), the last-said phrase 18 → 20 (owner's decision on #383; the sizes are the assistant's proposal).
2. The two lines above 練習する go; the button says the number of questions itself: 「▶ 10問 練習する」, the count `min(PRACTICE_SIZE, phrases on)` (owner's decision on #383).
3. The order of 練習する is told only in the ？ sheet (葉の色の決まり, spec 087), which already has it; the sheet does not change (owner's decision on #383).
4. 「今日言えた」 keeps its label; only the leaf goes.
5. The count is a text of its own before 「練習する」 (a `lead` of `Button`), so that the unit tests that find 「練習する」 keep finding it (whether the Maestro flows do on iOS is not verified; see the spec).
6. Home must still fit on one screen (spec 089): the change removes more height than it adds.
