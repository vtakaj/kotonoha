---
id: 156
title: The app icon and the launch screen in the new colours — an off-white leaf on deep green with a small gold mark under it, on iOS, on Android and on the launch screen
status: approved                  # draft / approved / done (only a human can set approved)
work_item: work-items/156-icon-and-launch-deep-green.md
irreversible: []
issues: [652]
human_check: [on the iOS simulator after the app is removed and installed again, the owner sees (1) the app icon on the home screen and in Settings or Spotlight (a small size), an off-white leaf with its face on deep green and a short gold bar under it, the leaf and the bar told apart at the small size; (2) the launch screen, the same leaf and bar on the same deep green as the icon, and whether the change from that deep green to the warm off-white of home is acceptable; (3) if an Android emulator is at hand, the adaptive icon in a round and a squircle mask with nothing cut off, and the themed (monochrome) icon; (4) says whether what Decisions for a human leaves to the owner is acceptable (the face kept, no dark outline, the gold bar and its size, the gold on deep green at 2.55:1, the launch screen on deep green)]
---

## Purpose

#652: the owner chose proposal A for the app icon — a deep green (`#1F5A44`) ground, a warm off-white leaf in the middle (the leaf stays the motif), a small restrained gold mark under the leaf, flat and readable when small — and asked for the launch screen in the same colours. Spec 148 moved the app to the colours of #608 and left the icon, the launch screen and `app.json` on the colours of look A; decision 003 says the icon and the launch screen take the same colours as the app. This spec brings them back together.

Refs #652.

## Before this spec

Nothing. The patch was made on main 6265992 (specs up to 155 merged). The images of `specs/assets/156/` come with this spec and are in main when the change is made.

## Scope

- In scope: `app.json` (two colours), five images in `assets/` (`icon.png`, `android-icon-foreground.png`, `android-icon-background.png`, `android-icon-monochrome.png`, `splash-icon.png`), `src/appConfig.test.ts`
- Out of scope: every other file. The palette (`src/theme.ts`) and every screen of the app, `src/Leaf.tsx` (the leaf in the app keeps its outline and its colours), the store images and listing (`store-listing/`, #63), `docs/`, `design/`, `e2e/`, the native projects. No dark variant of the icon or the launch screen. No new dependency

## The change

The change is exactly what `work-items/156-icon-and-launch-deep-green.patch` makes: apply it with `git apply work-items/156-icon-and-launch-deep-green.patch` and change nothing else. Do not run `npm install`. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **The drawing** (`specs/assets/156/*.svg`). Leaf B of spec 039, in the same paths, rotation and face placement, in new colours: the body, its 2.4 stroke and the petiole in the warm off-white `#FAF7F0` (no dark outline); the face (the closed eyes and open mouth of 色づいた) and the faint vein at the tip in the deep green `#1F5A44`, so they read as cut out of the leaf. Under the leaf, a short gold bar `#B8892B` (`palette.gold`), 200 x 48 with round ends on the 1024 icon, the shape of the gold mark under 「できた！」 (spec 148). The leaf and the bar are one group, drawn in a 1024 frame with the leaf at `translate(224,170) scale(12)` and the bar at x 412, y 780.
2. **The images.** Each PNG is rendered from the SVG beside it with `rsvg-convert` (`rsvg-convert X.svg -o X.png`), at the sizes of specs 023, 031 and 039:

| Image | Size | Transparency | What it holds |
|---|---|---|---|
| `icon.png` | 1024 square | none (RGB) | the group on a deep green square |
| `splash-icon.png` | 1024 square | transparent around the drawing | the group at 1.5 times, centred |
| `android-icon-foreground.png` | 512 square | transparent around the drawing | the group at 0.46, centred, inside the middle 61 percent (x and y 100 to 412) and inside the safe circle of 66/108 |
| `android-icon-background.png` | 512 square | none | one colour, the deep green |
| `android-icon-monochrome.png` | 432 square | transparent around the shape | the leaf, petiole and bar in white with the face cut out, at the scale of the foreground |

3. **`app.json`**: the `backgroundColor` of `expo-splash-screen` goes from `#F3F5F9` to `#1F5A44`, and `android.adaptiveIcon.backgroundColor` from `#FFD84D` to `#1F5A44`. The image paths and `imageWidth` (160) stay.
4. **`assets/`**: the five images are copied from `specs/assets/156/` as they are (`command cp -f`), not drawn, resized or converted again.
5. **`src/appConfig.test.ts`**: the new colours, the comparison of both colours with `palette.accent` (the check spec 148 took out, now against the deep green), and the comparison of the images with `specs/assets/156/`, the background image included.

Contrast (WCAG 2.x): off-white on deep green 7.54:1; gold on deep green 2.55:1 (a mark, not text; see Decisions for a human).

New tests: none. Removed tests: none.

Renamed existing test (1):

- `src/appConfig.test.ts`: "app.json › the launch screen is the leaf on the ground colour" becomes "app.json › the launch screen is the leaf on the deep green of the icon" (the old name names the ground colour, which the launch screen no longer uses); it checks `#1F5A44`, and again that it equals `palette.accent`

Changed existing tests (3; names kept), all in `src/appConfig.test.ts`:

- "app.json › the release signing plugin is the last plugin and the others are unchanged" (the splash entry with `#1F5A44`)
- "app.json › the icon images are the prepared ones" (compares with `specs/assets/156/` and adds `android-icon-background.png`)
- "app.json › the icons point at the images in assets" (`#1F5A44`, and again that it equals `palette.accent`)

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/156-icon-and-launch-deep-green.patch` succeeds on the branch, and `git diff --binary origin/main...HEAD -- app.json assets src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/156-icon-and-launch-deep-green.patch` (`7f30245a353c754755fba31657b6f3e3b2dbdfd8` when this spec was written) |
| AC-2 | The four tests of the list above pass | The commands of "The tests (AC-2 and AC-3)" below: the first run exits 0, and the `Tests:` line of `ac2.txt` counts `4 passed` and no `failed` |
| AC-3 | The four tests fail with the colours and images of main, and pass again when the change is put back | The steps of "The tests (AC-2 and AC-3)" below |
| AC-4 | The images have the sizes of the table | `sips -g pixelWidth -g pixelHeight -g hasAlpha assets/icon.png assets/splash-icon.png assets/android-icon-foreground.png assets/android-icon-background.png assets/android-icon-monochrome.png > .koba/evidence/156/ac4.txt` shows 1024 x 1024 with `hasAlpha: no` for `icon.png`, 1024 x 1024 with `hasAlpha: yes` for `splash-icon.png`, 512 x 512 with `hasAlpha: yes` for the foreground, 512 x 512 with `hasAlpha: no` for the background, 432 x 432 with `hasAlpha: yes` for the monochrome image |
| AC-5 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope and files under `.koba/evidence/156/`; in particular `git diff --stat origin/main...HEAD -- src/theme.ts src/Leaf.tsx docs store-listing design e2e package.json package-lock.json` prints nothing |
| AC-6 | The checks pass, with as many tests as before | `.koba/verify.sh` passes, and its `Tests:` line counts the same number as the same run on `git merge-base origin/main HEAD` (921 and 921 when this spec was written: none added or removed, 1 renamed and 3 changed as listed above) |

## The tests (AC-2 and AC-3)

Run the steps after the change is committed on the branch, in one shell (zsh or bash) on macOS, from the root of the repository.

```sh
mkdir -p .koba/evidence/156
T='the launch screen is the leaf on the deep green of the icon|the release signing plugin is the last plugin|the icon images are the prepared ones|the icons point at the images in assets'
npx jest src/appConfig.test.ts -t "$T" > .koba/evidence/156/ac2-full.txt 2>&1
grep -e '● ' -e 'Tests:' .koba/evidence/156/ac2-full.txt > .koba/evidence/156/ac2.txt
```

For AC-3, keep copies of the six files, put main's in their place, run the same tests, and put the copies back:

```sh
F='app.json assets/icon.png assets/android-icon-foreground.png assets/android-icon-background.png assets/android-icon-monochrome.png assets/splash-icon.png'
B="$(git merge-base origin/main HEAD)"
mkdir -p .bak/s156
for f in $(echo $F); do command cp -f "$f" ".bak/s156/$(basename "$f").orig"; done
for f in $(echo $F); do git show "$B:$f" > "$f"; done
npx jest src/appConfig.test.ts -t "$T" > .koba/evidence/156/ac3-full.txt 2>&1
grep -e '● ' -e 'Tests:' .koba/evidence/156/ac3-full.txt > .koba/evidence/156/ac3.txt
for f in $(echo $F); do command cp -f ".bak/s156/$(basename "$f").orig" "$f"; done
git diff --binary "$B" HEAD -- app.json assets src | git patch-id --stable >> .koba/evidence/156/ac3.txt
npx jest src/appConfig.test.ts -t "$T" 2>&1 | grep -e '● ' -e 'Tests:' >> .koba/evidence/156/ac3.txt
for f in .bak/s156/*.orig; do command rm "$f"; done
rmdir .bak/s156 .bak
```

`ac3.txt` must show, from the run with main's files, `4 failed` and each of the four tests on a line of its own:

- `app.json › the launch screen is the leaf on the deep green of the icon`
- `app.json › the release signing plugin is the last plugin and the others are unchanged`
- `app.json › the icon images are the prepared ones`
- `app.json › the icons point at the images in assets`

then the id of AC-1, then `4 passed` and no `●` line from the run after the copies are back. `git status --short -- . ':!.koba'` must print nothing (after the evidence is committed); `.bak/` is never committed.

## Notes

- The tests compare bytes (`icon.png` and the others against `specs/assets/156/`), so copy the images, do not render them again: another version of `rsvg-convert` may write other bytes.
- To see the drawing at a small size, render the SVG smaller (`rsvg-convert -w 29 -h 29 specs/assets/156/icon.svg -o "$TMPDIR/icon-29.png"`). At 64 and 29 pixels the leaf, its face and the gold bar were checked by eye when this spec was written; at 29 the bar is about a pixel and a half high and still shows.
- The first build after this change regenerates the native projects; the old icon can stay in the simulator until the app is removed and installed again.
- jest checks the colours, the paths and the bytes of the images, not how they look: that is the human check. E2E is outside the gate and not a criterion.

## Decisions for a human

- **The face stays** on the icon leaf, in deep green as if cut out, so the icon is the same character as the leaf in the app and the monochrome icon keeps the face cut out as in spec 039. A leaf with no face (a plain silhouette, a little simpler when small) is the other choice (assistant's choice).
- **No dark outline** on the icon leaf: the 2-point ink outline of the app's leaf would barely show on deep green; the leaf is one flat off-white shape. The leaf in the app (`src/Leaf.tsx`) does not change.
- **The gold mark is a short bar with round ends** under the leaf, the shape of the mark under 「できた！」, 200 x 48 on 1024 (thicker than the 40 x 4 of the screen, so it shows at small sizes). A dot or a small star were other choices (assistant's choice).
- **Gold on deep green is 2.55:1.** It is a mark and the owner asked for a restrained gold; a lighter gold would stand out more but would not be `palette.gold` (assistant's choice).
- **The launch screen stands on deep green**, like the icon, not on the warm off-white of home: the launch screen then reads as the icon opening up. It means a change of colour from the launch screen to home; the off-white ground with the green leaf was the other choice (assistant's choice).
- **Both colours in `app.json` equal `palette.accent`**, and the tests say so again (spec 148 had taken that check out); a change of the accent then fails the test until the icon is redone.
- **Docs** (for the owner's docs pull request, not this spec): `docs/decisions/003-look.md` and `003-look.ja.md` — in the Decision list, the line on the icon and the launch screen (since spec 156 they take the deep green, the off-white and the gold of #608 again; the sentence that they differ from the app goes), and under how it came about, a line for #652 and spec 156.
