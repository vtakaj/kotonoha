# Work item 145: seven more phrase sets

## Request

Do #609: add the seven phrase sets listed there, ten phrases each, exactly as written (Japanese native, English target), in the order of the issue. Item 8 of the first set, 「先に始めておいてください / Please start without me.」, is near an existing phrase; the owner decided to include it as written and to keep the existing one unchanged.

## Decisions

1. The patch is made on main 6ebfe9b (specs up to 144 merged).
2. The sets are in a new file `src/phraseSets/dailySets.ts` (`DAILY_SETS`), in the shape of the sets of specs 094 and 096; `MORE_SETS` stays eight.
3. They reach new and existing devices through schema version 12, off.
4. Ids: make-plans, requests-and-thanks, bugs-and-trouble, family-mornings-and-nights, restaurant, getting-around, hobbies (assistant's choice).
5. Tags from the tags the app has; colours go on in the turn of `sticker2` to `sticker5` (assistant's choice).
6. 14 tests are added; 40 are changed (listed in the spec); none is renamed or removed.
7. `docs/` is not changed.
8. The spec is written as approved, as the owner asked.
9. The change is kept as `work-items/145-seven-more-sets.patch` (as specs 130 to 144).

Refs #609.
