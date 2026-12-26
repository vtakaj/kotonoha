# Work item 157: questions in 型で言う

## Request

#657: the owner wants to practise asking, both a sentence said as a question (Do you...? / Did you...? / Can you...?) and an opening with a question word (What / Why / When / Where / How). The comment on #657 recommends a small part in both places, and this work follows it: a new kind of card 疑問形 in 替えて言う, one for each pattern where the question is natural, with no more steps in the ladder; and new patterns that ask, for 会議・旅行・雑談, built as the existing patterns. 質問に答える does not change.

## Decisions

1. The patch is made on main 57fe7b6 (specs up to 156).
2. `SwapKind` gains `question`, labelled 「疑問形」; `src/Practice.tsx` shows it through `SWAP_LABELS` with no change.
3. In 20 of the 32 patterns, the 疑問形 swap replaces the second swap (one of the two of spec 137). Every pattern keeps three swaps, so `SWAP_CARDS` stays 3 and the ladder keeps its length.
4. A 疑問形 swap is the one kind allowed to leave the pattern; the rule of spec 137 holds for every other swap.
5. Five patterns are added after the 32, one for each question word (What do you think about ~ / Why don't we ~ / When can you ~ / Where is ~ / How was ~), each with two phrases, three swaps and an example; three go to 会議で, one to 旅行で, one to 雑談で.
6. `SCENE_QUESTIONS` is not changed; a ladder of one of the five skips 場面で言う.
7. Database version 13 (no table change) adds the 10 phrases of the five patterns to a device with the chunk set in, on or off, as version 6 did (spec 045).
8. Today's pattern of a day moves with the number of patterns; `src/todayPattern.ts` is not changed, and the tests of 2026-07-01 follow it.
9. 14 tests are added, 72 changed and 2 renamed; none is removed.
10. `docs/` is not changed; the rows and items to update are listed in the spec for the owner.
11. The spec is written as approved, as the owner asked.
12. The change is kept as `work-items/157-question-forms.patch` (as specs 130 to 156).

Refs #657.
