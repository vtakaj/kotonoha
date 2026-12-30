# Work item 210: the chunks data

## Request

#836 (filed by the owner, 2026-12-30): define a chunk as the unit for saying and recalling the English aloud, not only a cut for showing the answer, and give every one of the 74 sentences of the patterns `chunks: string[]`: the first chunk an opening one can say aloud, short sentences cut too when the opening is worth practising, cut by units of English meaning (not mechanically by grammar, not in Japanese word order), with a test that the chunks joined are the sentence, and the relation with the core and chunk of the extensions sorted out. Today 14 sentences have a `core` (spec 200) and 60 come in one block. This spec is the data step: the chunks and their tests. The display by chunks is a later spec, after another change to `src/Practice.tsx` is merged; the open points of #836 (the interval per chunk, colours or spacing, sentences without chunks) stay open for it. No visible change.

## Decisions

1. The spec is written as approved. `issues` is []: this is the data step of #836, which stays open for the display (Refs #836).
2. A required `chunks: string[]` on each phrase of `CHUNK_SET` (the shape of #836), written as words. `chunks.join(' ') === target` exactly; punctuation stays with its word, and the end mark is on the last chunk only.
3. The 74 chunk lists are a proposal for the owner to check, listed in full in the spec: 60 sentences in two chunks, 12 in three, 2 in four, none in one; the first chunk is two words or more, no chunk longer than six. 8 sentences cut inside the fixed words of their pattern (a preposition that starts a phrase of direction, topic or purpose begins the next chunk).
4. Where a sentence has a `core` (14), the core is its first chunks joined and at least one chunk follows. `core` is not removed or changed, and no display code changes (`Practice.tsx`, `answerBlocks.ts`, `extensionCard.ts` as they are).
5. The extensions of spec 202 get no chunks here: a simple rule covers 33, but one would get five chunks and the 4 new cores need chunks by hand; a later point.
6. Nothing reads the chunks; nothing is stored (no migration).
7. Tests: 3 added in a new group of `src/phraseSets/chunkSet.test.ts`; none renamed or removed; 1 existing test changed ("the chunk set is the 37 patterns of specs 034, 045 and 157": its literal has the chunks, and a phrase has the key `chunks`). The tests go from 1091 to 1094.
8. Every judgement (the doubtful cuts, the shape, the relation with the core, the extensions, the bounds) is written under "Decisions for a human" with a recommendation.
9. The patch covers `src` and is made on `origin/main` at `9513b88`. If it no longer applies, it is made again and not merged by hand.

Refs #836.
