# Work item 204: the extension between the steps of a ladder

## Request

#806: the owner decided (2026-12-30) that practice that makes a sentence longer does not ask the learner to add on by themselves but practises, between steps, the finished sentence of a short core with one chunk added after it (docs/requirements.md, the principles of practice and "The opening and the longer sentence (2026-12-30)"). Spec 200 gave the sentences of the chunk set their cores and the delayed display in two blocks; spec 202 wrote one extension for each pattern of the chunk set (`src/phraseSets/chunkExtensions.ts`), which nothing reads yet. Make the app practise that extension between the steps of the ladder: where it comes, how it is shown, how it is marked and recorded, with patterns and practices without an extension as before. Decision 009, item 5 and spec 080 stay as they are.

## Decisions

1. The spec is written as approved. `issues` is []: #806 is a docs issue the owner closes (Refs #806).
2. The steps are those of a ladder (spec 177's `STEPS`): 基本のひとこと (the sentences of the pattern, where the short core is said), 表現を広げる (the cards of 替えて言う) and 会話で使う (続きを言う and 場面で言う). The extension comes after the sentences of its pattern and before the next step: before the swaps, or before 続きを言う when there are no swaps. 33 of the 37 extensions build on a sentence of the pattern (spec 202), so the learner says it just after that sentence.
3. It comes only where a step follows the sentences: 練習する (from home, from the notice, もう少し練習する) and 表現を広げる. A practice of the sentences alone (型をえらぶ, the practice of 基本のひとこと) has none, nor a pattern not in the chunk set.
4. It is shown like a sentence: the Japanese, the wait, 答えを見る, the chip of the pattern, no label. The answer is its core and then its chunk, `CHUNK_PAUSE_MS` (500 ms) later: `answerBlocks` of spec 200 also finds the extensions. First-words mode (spec 080) keeps the word at a time up to the first words.
5. It is marked and not recorded, like a card of 替えて言う (spec 128): no attempt is saved, it is not in the end list, it does not move 「N / T」, and a missed one comes back at the end (at most three showings), with no hint. Recording it would need a stored phrase or attempts with no phrase: no stored data or schema changes here.
6. New `src/extensionCard.ts` (`extensionCardOf`, a phrase with an id that starts with `extension:`, never stored); `Practice.tsx` puts it in the queue and treats it as a swap is treated for the save and the count. `chunkExtensions.ts` and its test are not changed (spec 203 changes them).
7. No new UI string.
8. Tests: 7 added; none renamed or removed; 38 existing tests changed because every ladder of a pattern of the chunk set has one more card (20 in `Practice.test.tsx`, 1 in `useEncouragement.test.tsx`, 17 in `App.test.tsx`, of which 5 only through the shared helper `passSwaps`). The tests go from 1080 to 1087.
9. The patch covers `src` and is made on `origin/main` at `2affd2c`. If it no longer applies, it is made again and not merged by hand.

Refs #806.
