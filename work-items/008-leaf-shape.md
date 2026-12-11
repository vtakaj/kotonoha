# Work item 008: The leaf looks like a leaf

## Request

The leaf drawn in spec 007 is a square with two round corners and reads as a tag, not a leaf. Give it the shape of the design draft: two pointed tips on one diagonal, a round body, and a vein from tip to tip. Finish the colors of the practice screen on the way.

## Requirements served

None directly. It completes the leaf of work item 007 (the owner's decision of 2026-12-11).

## Background

In the evidence of spec 007 (`007-list.png`, `007-end.png`) the leaf has its square corners at the top left and bottom right, no vein, and is 28 points wide. On the practice screen 「もう一度」 and 「次へ」 are still `#222`, because spec 007 did not name them.

## What is already decided

1. The tips of the leaf are at the bottom left and the top right; the other two corners are fully round
2. A vein runs from tip to tip. It is white (`#FFFFFF`), so it shows on a turning or turned leaf and not on a pale one
3. The leaf is 32 points wide and high in the list and at the end of practice
4. The outline, the three fills, the testIDs and the accessibility labels of spec 007 stay
5. 「もう一度」 is filled with `#1F6F4A` like 「言えた」, and 「次へ」 (after a failed save) is outlined in `#1F6F4A` like 「言えなかった」
6. No dependency is added; the leaf is still drawn with views
