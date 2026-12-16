---
id: 039
title: A smaller, centred header and leaf B — an upright leaf with a pointed tip
status: approved           # draft / approved / done (only a human can set approved)
work_item: work-items/039-header-and-leaf-b.md
irreversible: []
issues: []
human_check: [on the simulator, the home screen with leaves in the three states, the end screen of a practice, the app icon on the home screen and the launch screen (the operator attaches screenshots in a comment on the pull request), the points under Decisions for a human]
---

## Purpose

The owner found that the leaf with a face does not look like a leaf: with the stem on top it looks like a face with a mohawk. Among three drawn proposals the owner chose leaf B, an upright leaf with a pointed tip, tilted to the right, with the petiole below. The owner also asked for a smaller header with the app name in the middle, to give the list more room. The leaf of the app icon and the launch screen changes with it, so the app shows one leaf everywhere.

## Scope

- In scope: the drawing of `src/Leaf.tsx`; the header of the home screen in `src/App.tsx`; four images in `assets/` (`icon.png`, `android-icon-foreground.png`, `android-icon-monochrome.png`, `splash-icon.png`; `android-icon-background.png` is unchanged); the unit tests of these (`src/Leaf.test.tsx`, `src/App.test.tsx`, `src/appConfig.test.ts`)
- Out of scope: the three states of the leaf and when a phrase takes each (`src/leafState.ts`); the colours of the palette; `app.json`; the cards, the buttons and every other part of the home screen (spec 037); the practice screen (spec 038); the store images (#63); a new dependency

## The changes

1. **Leaf B.** `src/Leaf.tsx` draws, in its view box `0 0 48 50` (unchanged), the drawing of `design/kit.js`:
   - a group rotated 28 degrees around (24, 26) (`rotate(28 24 26)`) that holds the petiole `M24 43V47.5` (stroke `palette.text`, 2.4 wide, round caps), the body `M24 2C35 10 42 20 41 30C40 38 33 43 24 43C15 43 8 38 7 30C6 20 13 10 24 2Z` (testID `leaf-body`, fill the colour of the state, stroke `palette.text`, 2.4 wide, round joins) and a vein at the tip `M24 6V11` (stroke `palette.text`, 1.6 wide, round caps, opacity 0.45)
   - the face of today's leaf (testID `leaf-face`, the same paths for each state) inside a group `translate(24 29) scale(0.82) translate(-24 -28)`
   - The old stem on top (`M24 9V3`) is gone. The size, the testIDs, the labels and the decorative form of `Leaf` do not change
2. **The header.** The row of the app's leaf and 「kotonoha」 (`styles.brand`) is centred (`justifyContent` `center`) with a gap of 8. The leaf is 30 wide (was 56) and the name has `fontSize` 24 (was 40). The header has no other text (spec 037 removed the tagline)
3. **The icon and the launch screen.** The four images listed in Scope are replaced by the prepared images in `specs/assets/039/`: leaf B in its 色づいた state, on `sticker1` for the icon, transparent for the launch screen and the Android foreground, and a white shape with the face cut out for the Android monochrome icon. The backgrounds and `app.json` do not change

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | For each state, `leaf-body` has the `d` of change 1, fill the colour of the state, stroke `palette.text` and stroke width 2.4, and it is inside a `G` with the transform `rotate(28 24 26)` (or `rotation` 28 with origin 24, 26). That group also holds a path with `d` `M24 43V47.5` and stroke `palette.text`, and a path with `d` `M24 6V11`, stroke `palette.text`, stroke width 1.6 and opacity 0.45. No path has the `d` `M24 9V3` | `src/Leaf.test.tsx`: "leaf B" |
| AC-2 | For each state, `leaf-face` holds the same paths and circles as before this spec, and is inside a `G` whose transform is `translate(24 29) scale(0.82) translate(-24 -28)` or a transform that maps points the same way (the test checks the point (24, 28) maps to (24, 29) and (34, 28) to (32.2, 29)) | `src/Leaf.test.tsx`: "the face sits on leaf B" |
| AC-3 | The width, height, view box, testIDs, accessibility labels and the decorative form of `Leaf` are as before: all existing tests of `src/Leaf.test.tsx` pass unchanged | `src/Leaf.test.tsx`: the existing tests, unchanged |
| AC-4 | On the home screen the header row has `justifyContent` `center` and a gap of 8; its leaf (`leaf-mark`) is 30 wide; 「kotonoha」 has `fontSize` 24 and the typeface and colour it had | `src/App.test.tsx`: "the header is small and centred" |
| AC-5 | The images are the prepared ones: `assets/icon.png`, `assets/android-icon-foreground.png`, `assets/android-icon-monochrome.png` and `assets/splash-icon.png` are byte for byte the files of the same names in `specs/assets/039/`, and `assets/android-icon-background.png` is unchanged | `src/appConfig.test.ts`: "the icon images are the prepared ones" compares with `specs/assets/039/` and includes the monochrome image, and no longer compares `android-icon-background.png` (there is no copy of it in `specs/assets/039/`); `git diff --name-only origin/main...HEAD -- assets/android-icon-background.png app.json` prints nothing |
| AC-6 | The tests of earlier specs still pass. Existing tests are not changed, except in `src/appConfig.test.ts` the test "the icon images are the prepared ones" as AC-5 says; new tests are added for AC-1, AC-2 and AC-4. The pull request lists each changed test with the reason | `npm run test` passes; `git diff --name-only origin/main...HEAD -- 'src/**/*.test.ts*'` prints only names among `src/Leaf.test.tsx`, `src/App.test.tsx` and `src/appConfig.test.ts` |
| AC-7 | Nothing else changes | `git diff --stat origin/main...HEAD -- src/leafState.ts src/theme.ts src/Practice.tsx src/ui.tsx src/Icon.tsx src/storage app.json package.json package-lock.json docs` prints nothing; Check A of spec 013 (no colour outside the palette) still prints nothing |

## Notes

- **The mock.** The header and the leaf follow `design/home.html` and `design/kit.js`, which the owner checked. Where the mock and a criterion differ, the criterion wins and the pull request says where
- Copy the four PNG files as they are (`cp`); do not draw, resize or convert them. Each was rendered from the SVG beside it with `rsvg-convert`
- The images keep the sizes of spec 023 and 031: `icon.png` 1024 square, RGB; `android-icon-foreground.png` 512 square with the leaf inside the middle 61 percent; `android-icon-monochrome.png` 432 square; `splash-icon.png` 1024 square, transparent around the leaf
- The leaf of the face is smaller (0.82) because leaf B is narrower than the old round body; the face lines become about 2 wide
- The first build after this change regenerates the native projects; the old icon can stay in the simulator until the app is removed and installed again
- E2E is outside the gate and not a criterion

## Decisions for a human

- **Leaf B everywhere:** in the header, on the cards, on the end screen of a practice, in the app icon and on the launch screen. Keeping the old leaf on the cards was the other choice; one leaf was preferred
- **The petiole and the outline are in `palette.text`;** the old stem was in the colour of the leaf
- **A faint vein at the tip** (opacity 0.45) was added in the proposal so the shape reads as a leaf
- **The header is 30 / 24 and centred.** The owner asked for "a little smaller"; 30 / 24 is what the mock shows
- **The Android monochrome icon changes** because its shape is the leaf's
