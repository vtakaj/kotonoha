# Work item 065: The follow-ups of specs 061 and 064

## Request

The verifiers of specs 061 (#271) and 064 (#274) left points about tests that pass too easily, and one stale evidence file. The owner asked to work through the issues without stopping for questions.

## What we know

- Without `jest.advanceTimersByTime(1)`, `expectNoTimerLeft` sees 6 timers after やめる; with `advanceTimersByTime(0)` the test passes. So they are 0 ms timers, and advancing 0 ms keeps the check strict for 1 ms timers.
- The regex fix, `minHeight` without default and the ScrollView type check pass on main (tried locally before writing the spec).

## Decisions

1. Advance 0 ms rather than not at all (the verifier's suggestion of no advance fails on React Native's own 0 ms timers).
2. Leave the stale `.koba/evidence/061/run.md` to the owner: it is a past run's record.
3. Put all test points in one spec.
