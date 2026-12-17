# Work item 044: Tags on phrase sets

## Request

- #178: phrase sets can carry tags (for example ビジネス, デイリーミーティング, 旅行), and the sets can be narrowed by a tag.

## What we know

- The phrase sets screen of spec 041 lists the two sets in and out.
- More sets by scene are planned (#176).
- Mock: `design/tags.html`; the owner approved it.

## Decisions

1. Tags live in a new table `set_tags` (schema 5), seeded with first tags for the two sets.
2. One tag narrows the screen at a time; learners add and remove tags in a sheet.
