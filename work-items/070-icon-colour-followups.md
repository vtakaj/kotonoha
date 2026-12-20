# Work item 070: The follow-ups of specs 037 and 038

## Request

The follow-ups of specs 037 (#164) and 038 (#169) are still open. The owner asked to work through the issues without stopping for questions.

## What we know

- Each of pencil, plus, refresh, speaker and door in `src/Icon.tsx` is one `G` with stroke, width and `fill="none"`, holding paths with only `d`.
- Home has no `add-button` any more; `expectIcon` in `src/Practice.test.tsx` already reads within the button.
- In "the count follows a practice", `said-count` is checked on the practice screen, where it never shows.
- The three changes pass on main, with typecheck and lint clean (tried locally before writing the spec).

## Decisions

1. Write out the steps of `startPractice` in the one test rather than change the helper that many tests use.
