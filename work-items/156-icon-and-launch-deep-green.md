# Work item 156: the app icon and the launch screen in the new colours

## Request

#652: the owner chose proposal A for the app icon — a deep green (`#1F5A44`) ground, a warm off-white leaf in the middle (the leaf stays the motif), a small restrained gold mark under it, flat and readable when small — and the launch screen in the same colours. Spec 148 left the icon, the launch screen and `app.json` on the colours of look A.

## Decisions

1. One spec for the icon, the Android icons and the launch screen, written as approved (owner's instruction).
2. The images follow specs 023, 031 and 039: each PNG is rendered from the SVG beside it in `specs/assets/156/` with `rsvg-convert`, and the change only copies them into `assets/`.
3. The leaf is leaf B of spec 039 in off-white with no dark outline; its face and vein are deep green; the gold mark is a short bar with round ends under the leaf (assistant's choice).
4. The Android background image becomes deep green too, and the monochrome image is redrawn because the bar is part of the shape.
5. The launch screen background and the Android icon background are `#1F5A44`, and the tests compare both with `palette.accent` again (the check spec 148 removed).
6. `docs/` is not edited; the lines of decision 003 to fix are listed in the spec for the owner's docs pull request.
7. The change is kept as `work-items/156-icon-and-launch-deep-green.patch`, made with `git diff --binary` (assistant's choice).

Refs #652.
