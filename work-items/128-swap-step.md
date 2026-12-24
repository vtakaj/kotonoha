# Work item 128: 替えて言う (R-27) as a step of the ladder, three cards after the two sentences of the pattern

## Request

Decision 011 (ladder), the third step of its order, the part of 替えて言う only: the ladder of today's pattern is 声に出す → 文で言う×2 → 替えて言う×3 → 続きを言う → 場面で言う (item 1). Show the three swaps of spec 126 after the two sentences of the pattern, before today's share. 続きを言う and 場面で言う as steps are left for later specs. The owner's comments on #520: the way the pattern is highlighted is decided by a later screen spec, and the data keeps three so the screen can choose to show two.

## Decisions

1. Before this spec, a ladder (練習する, the notice, もう少し練習する) was the pattern card, the two sentences of the pattern, then today's share (specs 124 and 125); `CHUNK_SWAPS` (spec 126) was read by nothing (found in `src/App.tsx`, `src/Practice.tsx` and `src/phraseSets/chunkSwaps.ts`).
2. **Specs 123 to 127 come first.** The patch is made on main 0daa3cb with the patches of specs 123, 124, 125, 127 and 126 applied (assistant's choice: it reads `CHUNK_SWAPS`, adds to the ladder and uses `PILL`).
3. The swaps are shown only in a ladder, after the sentences of each pattern; the ▶ of 今日のひとこと目, pattern practice and a scene keep their sentences only (assistant's choice: decision 011 puts the step in the ladder).
4. A card of 替えて言う is shown like a sentence, with the 型 chip and a small label of what changes; the mock's underline and cue are not built (assistant's choice: the data has no cue, and the owner left the highlight to a later spec).
5. The swaps are not counted: not among the ten sentences (`PRACTICE_SIZE`), not in 「今日 N / M」, and not saved, so neither the spaced repetition nor the study time (R-31) sees them (decision 011, item 2 counts 「日本語から言う文」 only; the mock does not record them).
6. The notice shows the swaps too, after its two sentences (assistant's choice: decision 011, item 5 skips only the pattern card).
7. A missed swap comes back as the same card at the end, at most 3 showings, as a sentence does (assistant's choice: the way a missed step comes back with a hint is a later spec).
8. The number of cards is one constant, `SWAP_CARDS = 3` in `src/swapCards.ts`; 2 shows the subject and the tense (owner on #520). A pattern not in `CHUNK_SWAPS` skips the step (assistant's choice).
9. The change is kept as `work-items/128-swap-step.patch` (assistant's choice).
