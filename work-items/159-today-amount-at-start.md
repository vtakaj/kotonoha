# Work item 159: today's amount taken when practice begins, and two small fixes of the first-run notes

## Request

Fix #668: on a new install, finishing today's amount in the first practice shows 「今日の分は終わり」 but not the milestone 「はじめて、今日の分が終わった」, and the success tap of spec 149 does not come, because the App hands practice `amount.left` as it is at each render and the marks of that practice empty it. Take it once when practice begins, as the comment of `todayLeft` in `src/Practice.tsx` says, with a test through the App that fails on the code before the fix. Check whether any other prop of `Practice` has the same fault.

With it, take the parts of #666 and #667 that need no decision: cap the lines of a note at `MAX_FONT_SCALE`, and give each 閉じる a name of its own (the lines, the bubble, a tile's line) while it still reads 閉じる.

## Decisions

1. One spec, written as approved (owner's instruction). `issues: [668]`; #666 and #667 are taken only in part, so they are named in the text and not in `issues`.
2. #668: the App keeps `practiceLeft`, set where a practice starts (`startLadder`, `startPatternPractice`), and passes it as `todayLeft` (assistant's choice of where; #668 proposes the App). No other prop of `Practice` has the fault: each is taken once in `Practice`, fixed for the practice, or meant to move (`todayCount`).
3. #666, part: `maxFontSizeMultiplier={MAX_FONT_SCALE}` on each line of `Hint`. Where the bubble sits is the owner's decision and is not changed.
4. #667, part: `Hint` takes a required `closeLabel`; `CLOSE_LABELS` in `src/onboarding.ts` are 「案内を閉じる」, 「吹き出しを閉じる」 and 「説明を閉じる」 (the last is the assistant's word). Stopping the timer while a note shows is the owner's decision and is not changed.
5. Tests: 3 new (one through the App for #668, one in `Practice` with both notes on the screen, one in `Hint`), 5 changed (the tests that found 閉じる by its old name, and one that only gives the new prop). None renamed or removed.
6. Each new test, and each changed test that looks for the new name, is shown to fail with the source as on main; the test of #668 is also shown to fail with only its one line put back.
7. The change is kept as `work-items/159-today-amount-at-start.patch` (assistant's choice).

Refs #668. Part of #666 and #667.
