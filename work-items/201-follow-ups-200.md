# Work item 201: the follow-ups of spec 200

## Request

Follow-up #813: the points the verifier noted when it passed spec 200. None blocked the merge; each becomes a test, or is closed with its reason.

## Decisions

1. The spec is written as approved (the owner approves every spec of this kind). `issues` lists 813: both of its points are covered.
2. Tests only. No production code changes; the tests found no fault.
3. #813, first point: the count is written out as 6, not taken from `answerBlocks`, which is the code under test. The issue names the first sentence; the next sentence of the same test had the same loose check after spec 200, so it is counted too.
4. #813, second point: the fallback to `[]` is removed, and the test asserts that the fixed words are found before it checks where they are.
5. 2 tests changed, none added, removed or renamed. The tests stay at 1075.
6. The patch covers `src` and is made on `origin/main` at `ca06309`. If it no longer applies, it is made again and not merged by hand.

Refs #813.
