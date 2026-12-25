# Work item 144: 型をえらぶ and この7日間 read and drawn well

## Request

Do #600, #601 and items 1, 2 and 4 of #602 from the UI/UX review of 2026-12-26, with the three test points of #597 (spec 143): on 型をえらぶ, the count of a chosen chip is drawn in `palette.text` (3.43:1 → 6.55:1 on the accent); a chip is read so that every scene name reads well, in the form 「<場面>、<n>個の型」, keeping the selected state; `pattern-note` is capped at `MAX_FONT_SCALE`; the chip row runs to the screen edges (a negative horizontal margin equal to the screen padding, the same padding on the content); on home, 口に出したフレーズ of この7日間 leaves no lone last character at large sizes, with the technique used for #590. Item 3 of #602 (the English example breaking inside a word) waits for the owner's decision in #587 and is not in this work.

## Decisions

1. The patch is made on main f987042 (specs up to 143 merged, release 0.16.0).
2. The count of every chosen chip (すべて and a chosen scene) is `palette.text`; the others stay `palette.textSoft` (assistant's choice: one rule for a chosen chip).
3. A chip is read 「<name>、<count>個の型」, as #601's example; role `button` and `selected` are kept.
4. `pattern-note` gets `maxFontSizeMultiplier={MAX_FONT_SCALE}`; the patterns and their meanings stay uncapped.
5. A constant `SCREEN_SIDE = 24` names the side padding of `styles.container`; `home-scene-chips` has `marginHorizontal: -SCREEN_SIDE` and `paddingHorizontal: SCREEN_SIDE` on its content. The tab bar is not changed.
6. 口に出したフレーズ becomes two texts (口に出した, フレーズ) in a row that wraps (`week-phrases-label`), as the label of 毎日の通知 in spec 142 (#590); `lineBreakStrategyIOS="push-out"` is not used, as #590 saw it fail at this size.
7. #597: the misplaced copy of the comment is removed, `pattern-note` is checked after 会議で, and the title "every pattern" becomes "the five patterns practice takes next".
8. 5 tests are added; 1 is renamed and 10 changed (listed in the spec); none is removed.
9. The spec is written as approved, as the owner asked.
10. The change is kept as `work-items/144-chips-read-well.patch` (as specs 130 to 143).

Refs #600, #601, #602, #597.
