# Work item 037: Home cards — a pencil, the times said, no tagline

## Request

The owner filed three issues for the home screen:

- #149: put a pencil icon at the top right of a card instead of the 「直す」 button, and correct the phrase from it.
- #150: show at the bottom right of a card how many times the phrase was said, as a leaf mark and a number (example 「🍀4」).
- #155: remove 「言えるまで、口に出す。」 from the list.

## What we know

- The home screen is in `src/App.tsx`. A card is a row: the face leaf, the two sentences, and an outline `Button` 「直す」 that calls `openEdit`.
- The attempts of every phrase are already loaded (`attempts`, `resultsOf`), and the face leaf is computed from them.
- `react-native-svg` is already a dependency (the leaf is drawn with it). The app has no icon set.

## Decisions

1. One spec for the three issues, because they all change the phrase card and the header of the home screen.
2. The icons are drawn in a new `src/Icon.tsx`, not taken from a new icon package.
3. The count is every saved `ok` of the phrase, shown as 「N回」. A count of 0 is not shown.
4. The edit button keeps the label 「直す」 for screen readers and E2E.

## After the mock (design/home.html)

The owner looked at the mock and asked for three more changes, made in this spec:

5. The times said have no leaf mark, because it looked like the face leaf on the left. The count is a number with 「回」.
6. 練習する stands in the middle of the bottom row with a play icon.
7. フレーズを足す is used less and becomes a round + button at the right of 練習する.

Because 練習する needs an icon, the `icon` of `Button` moves from spec 038 to this spec.
