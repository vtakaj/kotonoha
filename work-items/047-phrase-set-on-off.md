# Work item 047: ON/OFF per phrase set

## Request

- #200 and pull request #203: the owner wants each phrase set to have an ON/OFF switch, with a masked leaf when off, and no list of sets to add (「足せるフレーズ集」). ON/OFF is per set, not per phrase.

## What we know

- Taking a set out deletes its phrases and their attempts (spec 041); putting it back adds the phrases anew.
- Phrases carry the set they came from in `setId` (spec 032); phrases the learner added have none.
- Decision 004: a schema step only adds; decision 008 records this exchange.
- Mock: `design/dashboard.html` (pull request #203).

## Decisions

1. ON/OFF lives in a new table `set_off` (schema 7); a set is on unless its id is there.
2. A set taken out before stays out; it is not added back (a database from version 1 holds the default phrases with no `setId`, so it would show them twice).
3. Practice leaves out the sets that are off; the home list keeps their phrases with a masked leaf until spec 050.

## Follow-ups

- Spec 048: open a set to see its phrases, and 「自分のフレーズ」.
- Spec 049: the learner's own sets.
- Spec 050: the home dashboard.
