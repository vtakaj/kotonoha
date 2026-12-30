# Work item 207: the follow-up of spec 206

## Request

Follow-up #828: the point the verifier noted when it passed spec 206. It did not block the merge; it becomes a test, or is closed with its reason.

## Decisions

1. The spec is written as approved (the owner approves every spec of this kind). `issues` lists 828: its point is covered.
2. No production code and no data changes; the test found no fault.
3. The app-level test of 例を見る on the screen of 続きを言う gets one assertion: the model comes before the first of the two sentences, compared with `placeIn` as `src/Practice.test.tsx` does for the step of a ladder.
4. The test of `src/ContinueIt.test.tsx` already fails when the order breaks. The new assertion is for the app-level test only, which passed it before.
5. 1 test changed, none added, removed or renamed. The tests stay at 1091.
6. The patch covers `src` and is made on `origin/koba/206-continue-model` at `edc1329` (PR #827, not yet merged). It is applied after #827 is merged. If it no longer applies, it is made again and not merged by hand.

Refs #828.
