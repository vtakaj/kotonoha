# Work item 057: Home after midnight

## Request

On 2026-12-19 the owner asked to fix the first point of #224: home's `now` is set only in `reload()`, so if the app stays open past midnight, 今日, the streak and today's cell show yesterday until the next reload.

## What we know

- `src/App.tsx` keeps `now` in state and sets it only at the end of `reload()`. `dashboardOf` in `src/dashboard.ts` works out today, the streak and the four weeks from `now`.
- A phone keeps the app in the background for days; coming back does not call `reload()`.

## Decisions

1. Move `now` at local midnight with a timer, and when the app becomes active on a later date.
2. Do not read storage again for this; the records do not change.
3. Leave the other three points of #224 open.
