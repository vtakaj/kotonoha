# Work item 158: the follow-ups of spec 157

## Request

Take the points the verifier left on spec 157 (#662). Only the tests change: the test of the 疑問形 card in 練習する also checks its English answer, "Are you looking forward to the weekend?", and the test of the five patterns that ask compares their examples with table B of spec 157 instead of only checking they are defined. Nothing the app does changes.

## Decisions

1. Both points go in one spec, written as approved (owner's instruction).
2. #662 (1): the test of spec 157 in `src/App.test.tsx` checks, after the 疑問形 card is revealed, that the screen shows "Are you looking forward to the weekend?" (`screen.getByText` on the whole sentence; assistant's choice).
3. #662 (2): the test of spec 157 in `src/phraseSets/chunkSwaps.test.ts` compares the examples of the five patterns, as pairs of the id and its example, with the strings of table B, using `toEqual`; the strings are written out in the test, not read from `specs/` (assistant's choice).
4. Each changed check is shown to fail on a break that the old test lets pass: the English of the 疑問形 swap, the Japanese of one example, the English of another.
5. No test is added, renamed or removed; the number of tests stays as on the branch before the change.
6. The change is kept as `work-items/158-follow-ups-157.patch` (assistant's choice).

Refs #662.
