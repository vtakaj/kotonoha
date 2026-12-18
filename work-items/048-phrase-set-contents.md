# Work item 048: Open a phrase set, and 「自分のフレーズ」

## Request

- #200 and decision 008: pressing a phrase set opens its phrases (the list that was on home), where phrases are checked and added; the app's sets cannot be changed.

## What we know

- Phrases added with ＋ have no `setId` (spec 032).
- ON/OFF per set is in `set_off` (spec 047).
- Mock: `design/dashboard.html`.

## Decisions

1. The phrases with no `setId` are shown as one more set, 「自分のフレーズ」 (id `mine`, no migration), always on the screen.
2. A set's contents reuse the cards of the home list; only 「自分のフレーズ」 has pencils and 「フレーズを足す」.
3. 「自分のフレーズ」 has ON/OFF like the other sets, as a row `mine` in `set_off`.

## Follow-ups

- Spec 049: sets of one's own (create, edit, delete).
- Spec 050: the home dashboard.
