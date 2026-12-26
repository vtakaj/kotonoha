# Work item 160: the follow-ups of spec 159

## Request

Take the points the verifier left on spec 159 (#673). Only the tests change: a test shows that a practice started from 型をえらぶ (`startPatternPractice`) that finishes today's amount also gets `doneTap` and the milestone `first`, and the test of spec 159 waits for each mark to be saved and read back instead of three empty `act` calls. Nothing the app does changes.

## Decisions

1. Both points go in one spec, written as approved (owner's instruction).
2. The patch is made on the head of PR #672 (spec 159, not merged when this was written), so that it applies to main once #672 is merged; the spec says how to check that first (owner's instruction).
3. #673 (1): a new test in `src/App.test.tsx`, in a group of its own for spec 160, runs 型をえらぶ (すべて) on a first launch with only the first three patterns kept, so that one practice of 型をえらぶ finishes today's amount (assistant's choice).
4. #673 (2): in the test of spec 159, after each 言えた, a wait (`findByText`) for 「今日 N / M」 (the end screen after the last mark), then a check of the marks in the database, replace the three empty `act` calls (assistant's choice).
5. The new test is shown to fail when only `startPatternPractice` stops taking what is left, while the old test file passes; both tests are shown to fail when #668 is put back.
6. 1 test is added and 1 changed; none is renamed or removed.
7. The change is kept as `work-items/160-follow-ups-159.patch` (assistant's choice).

Refs #673.
