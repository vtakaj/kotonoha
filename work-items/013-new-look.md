# Work item 013: A new look — rounded shapes, a leaf with a face, an all-season palette

## Request

Give the app a new look: a dark indigo ground, rounded cards and pill buttons, a rounded typeface, and a leaf drawn with a face whose expression changes with its state. One all-season palette now, held so that seasonal palettes can be added later. The button 「葉を足す」 becomes 「フレーズを足す」 (issue #46).

## Requirements served

No requirement in `docs/requirements.md` asks for a look, and this work item adds none. It serves purpose 1 ("thorough practice of output") indirectly: a person practises every day if they like opening the app.

## Background

The owner said of the present look: "つまらな過ぎる". Design entries were compared over two rounds. The owner chose the playful entry of round 1, asked for colours that do not read as autumn only, and chose one all-season palette over switching by season. The owner also said 「葉を足す」 is hard to understand.

Today the app has one green (`#1F6F4A`) on a near-white ground, the system typeface, and a leaf drawn as a 32-point view with two round corners (`src/Leaf.tsx`, specs 008 and 011). Colours are written where they are used (`src/App.tsx`, `src/Practice.tsx`, `src/Leaf.tsx`) and several tests of earlier specs pin them. The app has no drawing library and no custom font.

## What is already decided

By the owner:

1. The shapes: cards with a large radius for each phrase, pill buttons, a leaf with a stem and a face, three expressions for the three states
2. The typeface: Zen Maru Gothic
3. The all-season palette (the colours are in the spec)
4. 「葉を足す」 becomes 「フレーズを足す」
5. Seasonal palettes come later; the code holds the palette so that one more can be added

Proposed here; the owner approves them together with the spec:

6. Two weights of the typeface, not three (each weight is about 3.9 MB)
7. One lighter line colour for the borders of fields and outline buttons, so that a field can be told from the ground
8. The practice screen shows the leaf of the phrase being practised, as the mockups do
9. The fonts are embedded at build time, not loaded while the app runs
10. The launch screen stays white for now; changing it goes with the work on the icon and the splash image
