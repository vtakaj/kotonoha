# Work item 011: A clean pale leaf, and the tests the verifier marked as weak

## Request

Remove the white specks at the corners of a pale leaf (issue #34), and strengthen the seven tests that the verifier marked as weak in specs 008 to 010 (issue #36).

## Requirements served

None directly. It finishes the leaf of work items 007 and 008 and tightens the tests of work items 008 to 010.

## Background

A pale leaf is white inside, and its vein is white too, so the vein is not meant to show. Its two ends still show as white specks over the green border at the bottom-left and top-right corners (`.koba/evidence/010/009-home.png`; seen again on 2026-12-12 on a Release build with 12 pale leaves). On a turning or turned leaf the vein is what makes the shape read as a leaf, and its ends have not been reported as a problem.

The verifier's reports of specs 008, 009 and 010 each list tests that pass while checking less than their criterion says. None blocked a merge. They are listed in issue #36.

## What is already decided

1. A pale leaf draws no vein. A turning or turned leaf keeps the vein of spec 008 unchanged
2. The outline, size, corner radii, fills, testIDs and accessibility labels of the leaf stay
3. The seven points of issue #36 are fixed in the tests. The app's behavior does not change for them
4. The data shapes and `src/storage/` do not change, and no dependency is added
