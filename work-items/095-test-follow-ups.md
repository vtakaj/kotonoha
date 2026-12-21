# Work item 095: Test follow-ups of specs 092 and 093

## Request

Follow-up issues #395 (spec 092) and #409 (spec 093): two tests of "home is simpler" pass too easily, one test name is out of date, the e2e flows still match 「練習する」 although the button reads 「10問 練習する」, four tests assert `line` where `TAPPABLE` applies, `expectButton` checks the height with "at least", `STICKERS =[` lacks a space, and two styles of `App.tsx` write the tappable border by hand.

## Decisions

1. One spec for both issues; it changes tests, the e2e matchers and one space. The two style lines of `App.tsx` change to `...TAPPABLE`, with the same values, so nothing visible changes.
2. The e2e matcher is `'[0-9]+問.*練習する'`, so that the chip 「すべての型を練習する」 is not matched.
3. `challengeMark` and `tabs.pillOn` take `TAPPABLE` and keep the border (dropping it would change the look). `challengeIcon` is not named in the issue and is left alone.
4. Beyond the four tests of #409, the tests that assert those two styles (the tab pill, the mark of 3秒で言える？) also assert `text`, so that they stay in step with the source.
