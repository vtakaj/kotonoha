# Work item 146: one hero on home

## Request

Do the first part of #608 (the owner's decisions after a review with three votes): the card of 今日のひとこと目 and 練習する become one hero. Before practice it shows 「10問・約3分」 and when a press ends; once today's amount is done the same card says 「できた！」, keeps today's pattern and its example with 聞く, and the way to more practice is quiet. The four tiles step back so they do not compete with it. この7日間 and 今週○日 (147), the colours (148) and the haptics and celebration (149) are later specs; 「今日おすすめ」 and 小声・口パクモード are 検討 and not in this work.

## Decisions

1. The patch is made on main 6ebfe9b (specs up to 144 merged).
2. The size of a press is 「<PRACTICE_SIZE>問・約<SESSION_MINUTES>分」 with `SESSION_MINUTES = 3`, and the end condition is 「<PRACTICE_SIZE>問で終わります」, in one accessible row `today-plan` that wraps, between the example and 練習する (assistant's choice of the end-condition words).
3. The card is done when today's amount (R-33) is done (`amountDone`), the condition that already turns the button into 「もう少し練習する」 (assistant's choice).
4. Done: `today-done` 「できた！」 (heavy, 28, header) is the first line of the card; the first words, meaning and example with 聞く stay; `today-plan` goes.
5. Done, on the card: `practise-button` is the `outline` kind with 「もう少し練習する」; with no card it stays primary at the bottom.
6. The tiles step back: discs `palette.ground`, icons and names soft, names in the regular weight; sizes and order kept. Colours of the palette are not changed (spec 148).
7. 6 tests are added (one a guard that passes without the change); 6 are changed; none is renamed or removed.
8. The spec is written as approved, as the owner asked.
9. The change is kept as `work-items/146-home-hero.patch` (as specs 130 to 144).

Refs #608.
