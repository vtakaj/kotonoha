# Work item 035: Pattern practice

## Request

Practise a pattern by first showing it and then practising two phrases that use it (R-22, from the owner's statement of 2026-12-16).

## Requirements served

- R-22 in `docs/requirements.md`, proposed for version 1.0
- Uses the first chunk set of R-23 (work item 034)
- Purpose 1 (thorough practice of output): a pattern takes about 3 seconds plus two showings, instead of 9 seconds of saying and four compositions

## Background

Spec 015 practises a pattern inside ordinary practice when a phrase's English starts with one of ten patterns in `src/chunks.ts`: the pattern three times, then four compositions. The owner struck that requirement (R-17) out and replaced it by R-22 (pull request #127). Spec 034 adds a chunk set of 20 patterns whose 40 phrases are stored as phrases that point to their pattern, `chunkPhrases` to read them by pattern, and `patternWords` to find the words of the pattern in a sentence.

## What is already decided

By the owner (pull request #127 and the conversation of 2026-12-16):

1. Pattern practice: show the pattern, then practise two phrases that use it
2. On the pattern card the pattern is said once, and the card moves on after 3 seconds
3. Spec 015's group inside ordinary practice is dropped in favour of a separate pattern practice started from the home screen
4. The E2E check is off the gate: this work is checked by unit tests

Proposed here:

5. A pattern practice has five patterns (ten phrases), picked as ordinary practice picks phrases
6. Both phrases of a pattern are recorded like any phrase; a missed phrase comes back at the end with its pattern chip and without the card
7. In the answer the words of the pattern have the pattern colour, found by `patternWords`
8. `src/chunks.ts` stays for now; the practice screen no longer uses it

## Not in this work

- The chunk set and its data shape (work item 034)
- Choosing patterns by hand, a list of patterns, adding sets by hand
- Removing `src/chunks.ts`
