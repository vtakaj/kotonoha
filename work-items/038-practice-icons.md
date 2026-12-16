# Work item 038: Practice — icons, no leaf above the card

## Request

The owner filed four issues for the practice screen:

- #151: make 「もう一度流す」 a refresh icon and 「もう一度」. 「流す」 is not needed.
- #152: make 聞く the text 「聞く」 and a speaker icon.
- #153: make 「やめる」 at the top right a door icon and 「やめる」.
- #154: remove the leaf icon above the card.

## What we know

- The practice screen is `src/Practice.tsx`. 「もう一度流す」, 聞く and 「やめる」 are `Button`s of kind `outline` (`src/ui.tsx`). The leaf above the card is `<Leaf state={state} size={120} />`.
- Spec 037 adds `src/Icon.tsx` with line icons drawn with `react-native-svg`.
- The end screen shows the leaves that turned today; the issue is about the card during practice only.

## Decisions

1. One spec for the four issues, because they all change the same screen.
2. `Button` gets an optional icon, drawn before the label, so the three buttons look alike.
3. The leaf goes from every showing, including chunk and pattern practice; the end screen keeps its leaves.
4. Implemented after spec 037, which makes `src/Icon.tsx`.
