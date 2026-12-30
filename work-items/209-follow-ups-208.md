# Work item 209: the follow-up of spec 208

## Request

Follow-up #835: the point the verifier noted when it passed spec 208. It did not block the merge; it becomes a test, or is closed with its reason.

## Decisions

1. The spec is written as approved (the owner approves every spec of this kind). `issues` lists 835: its point is covered.
2. No production code and no data changes; the test found no fault.
3. The test from the wait to the whole answer keeps the flattened styles of `answer-card` and `answer-pair` while the first sentence waits, and compares them with the styles at each later point. The whole style is compared, not a list of keys, so any property that depends on the wait is caught.
4. The comparison is also made after 答えを見る on the next sentence, the other way the answer shows.
5. 1 test changed, none added, removed or renamed. The tests stay at 1095.
6. The patch covers `src` and is made on `origin/main` at `3cb23e6`. If it no longer applies, it is made again and not merged by hand.

Refs #835.
