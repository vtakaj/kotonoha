# Work item 132: the test follow-ups of specs 124 to 131

## Request

Add or tighten tests for the test points the verifier left on specs 124, 125, 127, 128, 129, 130 and 131 (#531, #533, #535, #538, #540, #542, #544). Only tests change.

## Decisions

1. **Specs 123 to 131 come first.** The patch changes their tests.
2. Only the points about tests are taken. The points about evidence files (#535 second, #540 first) and about how specs are written (#542 third) are left out; the spec lists them with the reason.
3. The owner said in chat that the spec may be written as approved.
4. #531: the clearing of the sentences and the patterns in `closePractice` cannot be seen on the screen, because every start sets them; the tests check what can be seen (`noCard`, `ladder`) after a practice that ends by itself (assistant's choice).
5. #533: M is made exact, and the order of today's share checked, by saving misses of yesterday for phrases outside today's pattern (assistant's choice).
6. #535: the search is made recursive, and one test is added so that a return to the flat search is noticed (assistant's choice).
7. Existing tests keep their names, also the spec 128 test that says "comes back once more" and now follows the card to its third showing (assistant's choice).
8. The change is kept as `work-items/132-test-hardening.patch` (assistant's choice).

Refs #531, #533, #535, #538, #540, #542, #544.
