# Work item 052: The answer shows the first words first

## Request

- #201 and decision 009: the main practice trains getting the first words out. Point 3: the first words are the opening chunk of a sentence (`I'm about to` in `I'm about to ~`). Point 5: after the native sentence, the first words appear alone, and the rest a moment later (the "two parts" of #43, split into the first words and the rest).

## What we know

- `src/Practice.tsx` reveals the answer one word at a time: after the delay (`answerDelayMs`, 2000 ms by default, spec 040), each step of `STEP_MS` = 240 ms shows one more word (spec 029). The first word is "fresh" (soft colour) for one step, then "shown".
- A phrase of the chunk set knows its pattern only through the practice entry (`PracticePattern` in pattern practice). In phrase practice the entry has no pattern, but `App.tsx` has `chunkEntries` (`chunkId` per phrase) and `CHUNK_SET` has the pattern of each `chunkId`.
- `patternWords(pattern, target)` (`src/patternWords.ts`) gives the positions of the fixed words of the pattern in the sentence, or `undefined` when the sentence does not follow it.
- Phrases of one's own and of the phrase sets have no pattern; decision 009 leaves their first words to this spec.

## Decisions

1. The first words of a phrase whose pattern opens with words (not with `~`) and which follows it are the words of that opening part. Otherwise they are the words up to the first comma, at most three.
2. After the delay the first words appear together; 1000 ms later the rest flows in, one word per step as today.
3. The same in phrase practice and pattern practice, and on 「もう一度流す」.

## Follow-ups

- The practice mock `design/practice.html` still shows the word-by-word flow.
- Decision 009, points 4 and 6 to 8, need no code now: the home buttons are spec 051's, the meaning of 「言えた」 and the test for features are policy, and no patterns are being added.
