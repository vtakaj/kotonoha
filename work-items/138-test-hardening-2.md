# Work item 138: the test follow-ups of specs 132, 133, 134 and 137

## Request

Fix the test points the verifier left on specs 132, 133, 134 and 137 (#548, #555, #559, #569), so that no test passes without checking anything or checks something other than what its name says. Only tests change.

## Decisions

1. **Spec 136 comes first.** The patch was made on top of it.
2. The owner asked for the four issues in one spec, written as approved.
3. #548: the app break the test is meant to catch is named in the test (the share of a notice practice cut to today's amount left), with a check that today's amount is done. The test before this spec also catches that break; the issue allows either naming a break or noting a regression guard (assistant's choice).
4. #555: the two steps are listed by their labels instead of a `while` (assistant's choice).
5. #559: the tries are given a time, so that the figure has a unit, and the expected strings are literals (assistant's choice).
6. #569: the number test requires at least one `number` swap, without pinning which; the hard part test compares what follows the fixed part with the base sentence, case and punctuation aside (assistant's choice).
7. The names of the tests are kept (assistant's choice).
8. The change is kept as `work-items/138-test-hardening-2.patch` (assistant's choice).

Every point of the four issues is taken. None is left out.

Refs #548, #555, #559, #569.
