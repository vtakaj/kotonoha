# Work item 199: the follow-ups of spec 198

## Request

Follow-up #805: the points the verifier noted when it passed spec 198. None blocked the merge; each becomes a change, or is closed with its reason.

## Decisions

1. The spec is written as approved (the owner approves every spec of this kind). `issues` lists 805: both of its points are covered or closed.
2. Tests only. No production code changes.
3. #805, first point: closed, because the evidence of a merged spec is not changed. The issue supposes that the lines are captured a second time after `tee -a`; in fact jest repeats the failures in its `Summary of all failing tests`. The spec records this and gives a `run` helper for later specs that leaves the repeat out. `specs/198-follow-ups-182-186-188.md` is not changed.
4. #805, second point: the comment is rewritten; what it says was checked against `selectContinue` and `CHUNK_SET`.
5. No break check: only a comment changes, so there is no behaviour a break could catch.
6. No test added, removed or renamed. The tests stay at 1066.
7. The patch covers `src` and is made on `origin/main` at `c78f3b5`. If it no longer applies, it is made again and not merged by hand.

Refs #805.
