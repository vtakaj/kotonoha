# Work item 063: The follow-ups of specs 059 and 060

## Request

The verifiers of specs 059 (#262) and 060 (#265) left three points about tests: the 059 tests compute the expected pattern with a copy of the day formula, two lines have formatting slips, and the 060 look test does not check that the row's leaf is decorative. The owner asked to work through the issues without stopping for questions.

## What we know

- `WEDNESDAY` is 2026-07-01 12:00 local. Its day number mod 32 is 27, the chunk `feel-like`; mod 3 it is 1 (`still-working-on`), and 2026-07-02 mod 3 is 2 (`figuring-out-how-to`).

## Decisions

1. Write the expected patterns as strings and remove the helpers.
2. Put all three points in one spec, after spec 060 is merged.
