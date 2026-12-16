# Work item 041: The phrase sets screen

## Request

- #162: a screen that lists the phrase sets and lets the learner add and delete them.

## What we know

- Two sets ship with the app: `default` (30 phrases, spec 032) and `chunks-1` (20 patterns, 40 phrases, spec 034). Each phrase keeps its `setId`.
- Attempts are linked by `phraseId`; deleting phrases leaves attempts unless they are deleted too.
- Mock: `design/settings.html` (screens 3 and 4). The owner chose "the sets of the app, taken out and put back as a whole".

## Decisions

1. The screen is reached from the settings screen of spec 040.
2. Taking a set out deletes its phrases and their attempts after a confirmation; putting it back adds the phrases anew.
3. The set names are the operator's proposals.
