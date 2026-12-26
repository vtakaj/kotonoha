# Work item 161: 練習する counts its ten sentences, not today's amount

## Request

Home says 練習する is 「10問・約3分」, but the top of the practice showed 「今日 N / 7」 (today's amount) and went on after 「今日 7 / 7」 (#669). The owner decided on 2026-12-27: the top of the practice shows which of its ten sentences is in front, on the same ground as 「10問・約3分」 (PRACTICE_SIZE); today's amount (`todayAmount`) stays behind as the record of the day and is not shown in the practice. With 「今日 N / M」 gone, the test of spec 159 waits for something else before it counts the marks; it must not race the save (#677). What spec 159 made (today's amount taken at the start, 「今日の分は終わり」, the first milestone, one success tap) must not break.

## Decisions

1. #669 and #677 go in one spec, written as approved (owner's instruction).
2. The top of a ladder (練習する, the notice, もう少し練習する) shows 「N / T」: T the sentences of the practice (PRACTICE_SIZE when there are enough phrases), N the sentence in front, counted from 1. The wording follows the owner's example 「1 / 10」 and 「N / M 言えた」 of 3秒チャレンジ; VoiceOver reads 「T問中N問目」 (assistant's choice of the label).
3. The pattern card goes with its first sentence; the cards of 替えて言う and the steps of 続きを言う and 場面で言う keep the number of the sentence before them; a sentence that comes back after 言えなかった keeps the count at T (assistant's choice).
4. `Practice` takes `countSentences` (boolean) in place of `todayCount`; the pill's testID is `sentence-count` (was `today-count`); its text keeps `maxFontSizeMultiplier={MAX_FONT_SCALE}` as 残り does. `todayLeft` and the end screen are not touched, so today's amount still decides 「今日の分は終わり」, the milestone and the tap (assistant's choice).
5. #677: the test of spec 159 waits (`screen.findByText`) for 答えを見る of the next card, or the end screen after the last mark; the practice moves on only after the save is done, so the marks are counted after the save. It also checks the pill. The test of spec 160 already waits for the practice to move on (「残り N」) and is not changed (assistant's choice).
6. 3 tests are added, 2 removed (they checked 「今日 N / M」, which is no longer shown), 13 changed, 4 of them also renamed; the tests go from 941 to 942. The new App test is in a group placed after the group of spec 125, away from the end of the file.
7. `docs/` is not changed; what R-33 and decision 011 should say is in Decisions for a human of the spec.
8. The change is kept as `work-items/161-practice-count-of-ten.patch` (assistant's choice).

Refs #669, #677.
