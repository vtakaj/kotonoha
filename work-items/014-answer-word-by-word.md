# Work item 014: The answer appears a word at a time, from the left

## Request

In practice, the answer does not appear all at once. Its words appear one after another from the left, each first faint and then in full colour, so that the first words work as hints and the user tries to say the rest (issue #43).

## Requirements served

- R-2 in `docs/requirements.md` ("the native language is shown, and after some seconds the language being learned is shown. If I can say it before that, it is OK"): another way to show the answer. The request is new and is not in `docs/requirements.md` yet
- Purpose 1 (thorough practice of output): a hint keeps the user producing the rest of the sentence instead of reading the whole answer

## Background

Today the answer is hidden for 5 seconds while a time bar runs, then the whole sentence appears at once; 「答えを見る」 shows it before that (specs 002 and 006). Then the user marks 「言えた」 or 「言えなかった」. Spec 013 gives the practice screen its look: the answer stands in a card (`answer-card`) in the colour `accent`.

Issue #43 names two ways: one word at a time, or one sense group at a time. Sense groups need a step at registration and a change to the stored data. The owner then wrote on the issue: "左の方から、少しずつ、正解の文字の色が濃くなっていくのでもいいかも。"

## What is already decided

By the owner:

1. The answer can appear a piece at a time, as hints

Suggested by the owner as one possible way ("のでもいいかも"), and taken here:

2. It appears from the left, its colour growing stronger little by little

Proposed here; the owner approves them together with the spec:

3. The pieces are words, split at spaces. Nothing is prepared at registration and the stored data does not change. Sense groups are left for later
4. The 5 seconds of waiting stay. After them a word appears every 0.8 seconds
5. A word has three looks: not shown (invisible, not faint), faint (the newest word), and full colour. The colour changes in steps; there is no smooth fading
6. 「答えを見る」 shows the whole answer at once, before or during the hints. So "all at once" stays, one press away
7. 「言えた」 and 「言えなかった」 appear when the whole answer is shown. Whether a sentence said after some hints counts as 「言えた」 stays the user's own judgement, as today
8. This is the one way the answer appears; there is no setting to choose between ways
