# Work item 203: the follow-up of spec 202

## Request

Follow-up #818: the point the verifier noted when it passed spec 202. It did not block the merge; it becomes a test, or is closed with its reason.

## Decisions

1. The spec is written as approved (the owner approves every spec of this kind). `issues` lists 818: its point is covered.
2. The test of the new cores gets one assertion: a core with no `from` is not the `core` of a phrase of its pattern (spec 200).
3. `be-out` fails it, so its extension gets a new core: I'll be out of the office next Monday. (chunk next Monday). The other choice, a field that says the split core of a phrase is reused, is larger and is recorded in the spec. The changed sentence is in `human_check`.
4. The other 3 new cores pass the assertion and are not changed.
5. 1 test changed, none added, removed or renamed. The tests stay at 1080.
6. The patch covers `src` and is made on `origin/main` at `2affd2c`. If it no longer applies, it is made again and not merged by hand.

Refs #818.
