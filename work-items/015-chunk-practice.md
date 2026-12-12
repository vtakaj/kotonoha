# Work item 015: Chunk practice — say the pattern, then compose with it four times

## Request

When a phrase is built on a pattern such as `I'm about to ~`, practise the pattern: say it aloud three times, compose the registered sentence, then compose three more sentences in which the 「〜」 is changed (issue #45).

## Requirements served

- Purpose 1 in `docs/requirements.md` (thorough practice of output): a pattern said and used four times in a row is produced, not read
- The request is new and is not in `docs/requirements.md` yet

## Background

Practice shows one registered sentence at a time: the native sentence, then the answer, then a mark (specs 002, 006 and 010). Spec 013 gives the screen its look; spec 014 makes the answer appear a word at a time.

The owner described the flow on issue #45 with the example `I'm about to ~` and 「ちょうど出かけるところです」. An earlier reading of the issue (one sentence split into an opening and a rest) was wrong and is withdrawn.

## What is already decided

By the owner:

1. The flow: say the pattern about three times; compose the original sentence; compose three sentences with the 「〜」 changed
2. Saying the pattern moves on by time. The user does not press a button for each repetition
3. The three changed sentences are prepared: Claude writes them for each pattern and they ship with the app

Proposed here; the owner approves them together with the spec:

4. The app ships ten patterns, each with a short Japanese gloss and three sentence pairs. All are in the spec, so approving the spec approves their wording
5. A registered phrase gets chunk practice when its target begins with the fixed part of one of the patterns. Nobody marks anything, and the stored data does not change
6. One repetition lasts 3 seconds, so the saying takes 9 seconds
7. The four compositions each work like practice today (5 seconds, the hints of spec 014, 「答えを見る」, the two marks). Only the mark of the registered sentence is saved; the three changed sentences are not phrases and leave no record
8. A phrase marked 「言えなかった」 comes back later in the same practice as today, alone, without the saying and without the three sentences
9. In the answer the words of the pattern are yellow and the words that fill the 「〜」 are white
10. Patterns whose 「〜」 is not at the end (`I haven't ~ yet`) are left for later
