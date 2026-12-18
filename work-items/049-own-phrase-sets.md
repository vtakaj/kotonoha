# Work item 049: Phrase sets of one's own

## Request

- #200 and decision 008: 「＋ フレーズ集をつくる」 opens a sheet for the name and the tags; the pencil of the contents opens the same sheet to edit; deleting is in that sheet. The app's sets cannot be edited.

## What we know

- Phrases carry their set in `setId`; tags are in `set_tags` (spec 044); OFF is in `set_off` (spec 047).
- The contents screen and 「自分のフレーズ」 are spec 048.
- Mock: `design/dashboard.html`.

## Decisions

1. A set of one's own is a row of a new table `phrase_sets` (schema 8); it reuses `setId`, `set_tags` and `set_off`.
2. One sheet makes and edits a set (name and tags); deleting is in it, with a confirmation.
3. Names are unique across all sets.

## Follow-ups

- Spec 050: the home dashboard.
