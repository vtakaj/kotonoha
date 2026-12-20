# Work item 072: Review of the phrases at 「もうちょい」

## Request

#295 (owner): add a review mode with only the phrases at 「もうちょい」, so that little practice time goes where the first words do not come yet.

## What we know

- 「もうちょい」 is the leaf state `turning` (`src/leafState.ts`): the last attempts are `ok`, on one day only. Home counts these in `dash-almost`, over the phrases that are on (`onPhrases`).
- `selectPractice` already ranks a `turning` phrase as group 2; filtering that group gives the もうちょい phrases with the same order rule (longest ago first).
- A prototype on main (selection, button, tap) broke only one line of "the dashboard" (the texts of `dash-leaves`).

## Decisions

1. Put the entry under the もうちょい count, where the learner already sees how many there are, instead of adding another row to home (home already has today's card, the last said, the challenge and the scenes). No design mock: the button reuses the soft text and chevron of the existing look.
2. Practise phrases (not patterns), because the count is of phrases.
3. Show the button only when there is at least one もうちょい phrase.
