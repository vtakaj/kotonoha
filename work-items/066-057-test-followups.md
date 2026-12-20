# Work item 066: The follow-ups of spec 057

## Request

The verifier of spec 057 (#247) left two points about tests that pass too easily. The owner asked to work through the issues without stopping for questions.

## What we know

- Today the return test advances 15 hours from 7/3 10:00. The timer armed at the first render (7/1 12:00, delay about 12 hours) also fires within that advance, so the test passes even if the return does not set a new timer.
- With the return at 7/3 23:59 and an advance of 61 seconds, and with `expect(before).toBeGreaterThan(0)` in both tests, the two tests pass on main (tried locally before writing the spec).

## Decisions

1. Move the return to 23:59 rather than add a separate test.
