# Work item 168: the test of spec 167 counts the dots of the fireworks exactly

## Request

#704, noted by the verifier of spec 167: in `src/App.test.tsx`, the test "a 練習する that finishes today's amount ends with the 🎉 and its fireworks…" should assert the exact number of dots instead of `toBeGreaterThan(0)`. Tests only: the app does not change.

## Decisions

1. The spec is written as approved (owner's instruction).
2. The number is 32: the test is on a new install, so its practice is the first completion, a milestone (16 dots in each of 2 bursts). The 12 dots are for today's amount with no milestone.
3. One assertion changes, with a comment over it; no test is added, removed or renamed. The number is written as it is (assistant's choice).
4. The other loose assertions of the tests of spec 167 stay, for the reasons in Decisions for a human of the spec (assistant's choice).
5. The patch is made on dbbf69c. If it no longer applies, it is made again and not merged by hand.
6. `docs/` is not changed.

Refs #704.
