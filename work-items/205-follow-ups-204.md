# Work item 205: the follow-ups of spec 204

## Request

Follow-up #823: the points the verifier noted when it passed spec 204. None blocked the merge; each becomes a test, or is closed with its reason.

## Decisions

1. The spec is written as approved (the owner approves every spec of this kind). `issues` lists 823: its points are covered.
2. No production code and no data changes; the tests found no fault.
3. The test of the extension card and the test of the blocks of an extension each get one case written out, for `walk-you-through`: the whole card, and `[6, 8]`. The loops over every pattern stay.
4. The comment at the top of `chunkExtensions.ts` said nothing reads the file yet. Since spec 204 `extensionCard.ts` and `answerBlocks.ts` read it, and the comment names both.
5. 2 tests changed, none added, removed or renamed. The tests stay at 1087.
6. The patch covers `src` and is made on `origin/main` at `2cdda7e`. If it no longer applies, it is made again and not merged by hand.

Refs #823.
