# Work item 073: The Android back in the 3-second challenge

## Request

#305 (owner, found while making the wireframes of #297): the Android back during the 3-second challenge leaves the app. It should stop the challenge and go home, or similar.

## What we know

- The `hardwareBackPress` handler of `src/App.tsx` handles `practising` but not `challenge`, so it returns `false` and the system closes the app.
- `Challenge` stops speaking when it unmounts, and saves nothing; やめる only stops speaking and calls `onClose` (`setChallenge(null)`).
- A prototype passes all tests; its new test fails without the fix.

## Decisions

1. Do what やめる does: close the challenge and show home.
