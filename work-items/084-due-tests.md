# Work item 084: Test follow-ups of spec 083

## Request

Follow-up issue #354 (spec 083): the test "a turned phrase not due yet comes last…" should check the not-due phrase against phrases already practised, not new ones; and a test should check that 練習する passes the current time to `selectPractice`.

## Decisions

1. One test-only spec for both points. The app does not change.
2. The nine phrases become five turned and due and four turning, all practised after the not-due phrase, so the order only holds when `now` is used.
3. The App test uses the test database and Jest fake timers, as other App tests do.
