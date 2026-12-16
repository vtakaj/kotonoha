# Work item 040: Settings — the seconds before the answer, and the time bar in the accent

## Request

- #159: the timer bar of practice should not be black.
- #161: the time until the answer shows should be adjustable on a settings screen.

## What we know

- `src/Practice.tsx` waits `REVEAL_MS` (2000) before the first answer word; the bar `time-left` runs over the same time. Both bars use `palette.text`.
- The app has no settings screen and no stored settings; the database is at schema version 3.
- Mocks: `design/timer-bar.html` (three colours were drawn; the owner chose the accent) and `design/settings.html` (gear, settings screen).

## Decisions

1. The bar uses `palette.accent`.
2. Choices 1, 2, 3, 5 seconds; default 2; saved in a new `settings` table (schema 4).
3. A gear at the right of the home header opens the settings screen; 戻る returns.
4. The phrase sets screen (#162) comes in spec 041, as a row of this screen.
