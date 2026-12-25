# Work item 141: the test follow-ups of specs 139 and 140

## Request

Fix the test points the verifier left on spec 139 (#579), and move the helper `placeIn`, copied into four test files, into `src/lookHelpers.testutil.ts` (#582, left on spec 140). Only tests and the test helper change.

## Decisions

1. **Spec 140 comes first.** The patch was made on top of it.
2. The owner asked for the two issues in one spec, written as approved.
3. #579 (1) and (3): the checks are added to the tests of spec 139 (assistant's choice).
4. #579 (2): a new test, so that the test of フレーズ集 does not also go through a share and the paste screen. It checks まとめて足す on both of its steps (assistant's choice).
5. #579 (4): the test of the steps goes on to 場面で言う and checks the words of the label, so that it is known which step was checked (assistant's choice).
6. #582: `placeIn` and the type of the node it reads (`TreeNode`) are exported from the helper file, unchanged otherwise (assistant's choice).
7. The change is kept as `work-items/141-test-hardening-3.patch` (assistant's choice).

Every point of the two issues is taken. None is left out.

Refs #579, #582.
