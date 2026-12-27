# Work item 172: the tests of the leaf character check the pieces

## Request

#720, noted by the verifier of spec 171: in `src/LeafBuddy.test.tsx`, (1) check that at a milestone the pieces start 1.5 times larger and float 36 points down as they fade; (2) in the Reduce Motion test, also check that no `end-celebration-spark` is shown at the first frame. Tests only: the app does not change.

## Decisions

1. The spec is written as approved (owner's instruction).
2. The values are those of `src/Celebration.tsx` and agree with #720: scale 1.5 at the start of a milestone (1 otherwise), `FALL` 36.
3. The float is read as the average end of the pieces of a burst; today's amount is checked beside the milestone (assistant's choice).
4. "First frame" is the first one after Reduce Motion is read; before it the pieces are in the tree at opacity 0, and the app is left as it is (assistant's choice).
5. One test is added, none removed or renamed; the tests go from 970 to 971.
6. The patch is made on fbb56f5 (spec 171). If it no longer applies, it is made again and not merged by hand.
7. `docs/` is not changed.

Refs #720.
