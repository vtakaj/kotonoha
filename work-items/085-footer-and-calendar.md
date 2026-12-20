# Work item 085: A footer on home, and a calendar screen for what looks back

## Request

#340 and #343: home is two screens long, and what can be tapped is not clear. The proposal `design/home-nav.html` (#344) splits it: a footer with ホーム / カレンダー / フレーズ集, and a calendar screen for the figures that only look back. The owner decided on #344 (2026-12-20): the three tabs (#1), the book moves to the footer and 練習する is full width (#2), 型の練習 moves into the scene row but keeps the words 「型の練習」 (#4, ★3), today's tries and the streak move to the calendar (#7), the second tab is called 「カレンダー」 (#9). 今週 +N and the patterns said move with them, as in frame 3 of the mock.

## Decisions

1. This is the first step of the redesign: the footer, the calendar screen and the moves only. The criteria lines and the ？ sheet (087), the target text of 練習する (088), the raised and flat looks and the ▶ (089) and the month view (086) come later.
2. The calendar shows the panels as they are on home today (the four-week grid included), display only; the month view of the owner's later comment is spec 086.
3. フレーズ集 opens the phrase sets screen as the book button did, over the tab shown, with its back arrow; the footer is not on it (assistant's choice, open to the owner).
4. The 型の練習 chip is the first chip of 場面からえらぶ, reads 「型の練習」 over 「すべて N」, and shows when the old button showed (assistant's wording; the mock had 「すべての型」, and ★3 asked for the words 「型の練習」).
5. The calendar has no back arrow; the Android back on it goes to home, as the mock proposes.
6. The icons of the house and the calendar take the paths of the mock; the calendar's rect is drawn as a path so that `Icon` keeps to `G`, `Path` and `Circle`.
