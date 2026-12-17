# Work item 045: Twelve more patterns in 型で言う

## Request

- #176: focus the app on the first words, and keep adding first-word phrases. The owner listed candidates in a comment.

## What we know

- 型で言う (`chunks-1`) has 20 patterns × 2 phrases (spec 034). Five candidates overlap with them.
- Phrases are copied into the database when a set goes in, so a device that already has the set needs a migration step to get new patterns.
- The size shown on the phrase sets screen is computed from the data.

## Decisions

1. The twelve candidates go into 型で言う; no new set.
2. Schema version 6 adds them to devices that have the set in.
3. Fixed phrases become patterns with `~`, and examples that did not follow their pattern were changed.
