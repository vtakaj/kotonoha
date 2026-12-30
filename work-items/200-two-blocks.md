# Work item 200: the delayed display in two blocks

## Request

#806: the owner decided (2026-12-30) that the delayed display (#43, 時間差表示) splits into two blocks by default: the core (subject and verb, with its object) and the chunk added after it (docs/requirements.md, the principles of practice and "The opening and the longer sentence (2026-12-30)"). Today the answer flows in a word at a time after the delay, with a pause of 500 ms after the first words (spec 123), and the sentences of the chunk set have no core. Mark the core of each sentence of the chunk set that has one chunk after it, as a proposal for the owner to check, and make the delayed display show the core and then the chunk for the sentences of the chunk set. Sentences without split data keep today's display. This is the first spec of a series; the data of the extensions, practising the longer sentence between steps, and retiring self-extension come later.

## Decisions

1. The spec is written as approved. `issues` is []: #806 is a docs issue the owner closes (Refs #806).
2. The split is data in `CHUNK_SET`: an optional `core`, the words the sentence starts with, written as words (not a count) so it reads on the PR. 14 of the 74 sentences have one; the 60 others are one block. The core holds every fixed word of the pattern and is never cut between a verb and its object. A proposal for the owner to check, listed in full in the spec.
3. `answerBlocks(target)` (new `src/answerBlocks.ts`) finds the sentence word for word in the chunk set. Any other sentence (one's own, the phrase sets, 替えて言う, an edited sentence) has no blocks and keeps the word at a time with spec 123's pause after the first words, as the owner decided on this spec; decision 009, item 5 is not overridden. Whether those sentences get blocks is for a later spec. Nothing is stored: no migration.
4. Timing for the chunk set: the core at the end of the wait (where the first word comes in a word at a time), the chunk 500 ms later (new `CHUNK_PAUSE_MS`, as long as `FIRST_WORDS_PAUSE_MS`, which stays for the word at a time), the whole answer 240 ms after the chunk (`STEP_MS`). A sentence of the chunk set with no core comes whole at the end of the wait and is whole 240 ms later.
5. First-words mode (spec 080) is unchanged: a word at a time up to the first words, no blocks.
6. Only `Practice.tsx` shows the answer a word at a time; no other screen changes.
7. The header comment of `chunkSet.ts` says 37 patterns (it said 20).
8. Tests: 9 added, none renamed, 5 changed (three use sentences of the chunk set, two follow the cores in the data). The tests go from 1066 to 1075.
9. The patch covers `src` and is made on `origin/main` at `43e9464`. If it no longer applies, it is made again and not merged by hand.

Refs #806.
