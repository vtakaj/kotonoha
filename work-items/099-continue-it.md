# Work item 099: 続きを言う - continue an English opening in your own words

## Request

#349, format 2 「続きを言う」: train producing English without thinking in Japanese. Show only an English opening (the opening of a chunk of 型で言う, for example 「I'm about to...」), with no Japanese at all. The learner continues it freely in their own words, aloud or in their head; there is no timer and no speech recognition. 「例を見る」 then shows two example sentences taken as they are from 型で言う. The learner presses 言えた or 言えなかった (no single right answer; the judgement is "could I start and keep going"). Ten questions a round, then an end screen like the 3-second challenge's with the count of 言えた, and back to home. The entry is one card on home right under 3秒で言える？, of the same shape, titled 「続きを言う」 with a short subtitle; only this card is added. The count is kept for the end screen only: no leaf states, no database.

## Decisions

1. The design is the owner's (#349): opening only, free continuation, 例を見る with two examples from 型で言う, 言えた / 言えなかった, 10 questions, an end screen, one card under 3秒で言える？, nothing saved (owner's decision).
2. A new screen `src/ContinueIt.tsx` in the structure of `src/Challenge.tsx` (残り, やめる, card, marks, end screen) without the timer and 聞く (assistant's proposal).
3. The opening is `firstOf(pattern)`; the pattern that starts with `~` is left out (assistant's proposal).
4. The questions are the chunks with a phrase on, shuffled each round, one per chunk, ten at most; `selectContinue` sits next to `selectChallenge` in `src/practiceSelection.ts` (assistant's proposal).
5. The marks are enabled without pressing 例を見る (assistant's proposal; see the spec).
6. The card is in `sticker5`, with the shape and ▶ mark of 3秒で言える？ (assistant's proposal within the owner's "same shape and look").
7. The look follows spec 093: tapped things through `Button` and `CARD`; the opening card and the examples panel only shown, white or `flat`, with no border.
