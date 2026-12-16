# Work item 039: A smaller, centred header and leaf B

## Request

- The owner: the header 「kotonoha」 should be a little smaller to give the screen more room, with the text in the middle.
- The owner: the leaf does not look like a leaf; it looks like a face with a mohawk. Show proposals before changing it.

## What we know

- The stem on top of the round body reads as hair, and the round top with a pointed bottom reads as a head.
- Three proposals were drawn (A: a diagonal leaf, B: an upright leaf with a pointed tip and the petiole below, C: a sprout), each in the three states, with the header smaller and centred. The owner chose B.
- `design/home.html` and `design/kit.js` hold the chosen header and leaf (merged in #158).
- The app icon and the launch screen draw the leaf too (spec 031).

## Decisions

1. Leaf B replaces the leaf everywhere, including the icon and the launch screen.
2. The header leaf is 30 wide and the name 24, centred.
3. The images are prepared in `specs/assets/039/` and copied, as in spec 031.
