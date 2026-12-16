---
id: 031
title: The app icon and the launch screen in look A
status: approved         # draft / approved / done (only a human can set approved)
work_item: work-items/031-light-icon-and-launch.md
irreversible: []         # hard-to-undo decisions (data shape, visibility, authentication, public API, dependencies)
issues: []               # numbers of the issues this spec resolves. The pull request closes them when it is merged
human_check: [the icon on the home screen of the iOS simulator is the outlined green leaf on yellow, at launch the screen is light with the same leaf and then the light top screen follows without an indigo flash (the operator attaches screenshots of both in a comment on the pull request)]
---

## Purpose

After look A (spec 030) the app is light, but it still starts from an indigo launch screen under an indigo icon. With this spec the icon and the launch screen take the colours of look A, so the app looks the same from the home screen to the first screen.

## Scope

- In scope: four image files in `assets/` (`icon.png`, `android-icon-foreground.png`, `android-icon-background.png`, `splash-icon.png`); the launch screen colour and the Android icon colour in `app.json`; the tests of `src/appConfig.test.ts` that name those colours, and one new test there that compares the images
- Out of scope: `assets/android-icon-monochrome.png` (a shape without colour, unchanged); any screen of the app; a dark variant; the store images (#63); a new dependency

This spec builds on spec 030 (look A). It is implemented after the implementation of spec 030 is merged.

The drawing is the icon of spec 023 in the colours of look A: the leaf in its 色づいた state as spec 030 draws it (the body in `leafTurned` with an outline in `text`, 2.4 wide; the face in `text`; the stem in `leafTurned`). The icon and the Android icon stand on `sticker1` (`#FFD84D`); the launch screen stands on `ground` (`#F3F5F9`), the colour of the top screen. The finished images are in `specs/assets/031/`, each with the SVG it was made from (rendered with `rsvg-convert`).

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | The app icon is the prepared image | `cmp specs/assets/031/icon.png assets/icon.png` prints nothing |
| AC-2 | The Android foreground and background images are the prepared images, and the monochrome image is unchanged | `cmp specs/assets/031/android-icon-foreground.png assets/android-icon-foreground.png` and `cmp specs/assets/031/android-icon-background.png assets/android-icon-background.png` each print nothing; `git diff --name-only origin/main...HEAD -- assets/android-icon-monochrome.png` prints nothing |
| AC-3 | The image of the launch screen is the prepared image | `cmp specs/assets/031/splash-icon.png assets/splash-icon.png` prints nothing |
| AC-4 | The `expo-splash-screen` entry of `expo.plugins` is exactly `{ "backgroundColor": "#F3F5F9", "image": "./assets/splash-icon.png", "imageWidth": 160 }`, and its background colour equals `palette.ground`. The `expo-font` entry is unchanged | `src/appConfig.test.ts`: "the launch screen is the leaf on the ground colour" (the test is named exactly this; if spec 030 renamed it, it is renamed back) |
| AC-5 | `expo.android.adaptiveIcon.backgroundColor` is `#FFD84D` and equals `palette.sticker1`; the three image paths of the adaptive icon and `expo.icon` are unchanged, and each of the five files exists | `src/appConfig.test.ts`: "the icons point at the images in assets" |
| AC-6 | `#1E1B4B` no longer appears in `app.json` | `grep -c 1E1B4B app.json` prints 0 |
| AC-7 | Nothing else changes. Outside `.koba/`, `specs/` and `work-items/`, the diff from the base branch holds only `app.json`, the four images and `src/appConfig.test.ts` | `git diff --name-only origin/main...HEAD -- . ":!app.json" ":!assets/icon.png" ":!assets/android-icon-foreground.png" ":!assets/android-icon-background.png" ":!assets/splash-icon.png" ":!src/appConfig.test.ts" ":!.koba/**" ":!specs/**" ":!work-items/**"` prints nothing |
| AC-8 | The checks pass and no test is removed. In `src/appConfig.test.ts` the assertions about the launch screen colour and the Android icon colour expect the values of AC-4 and AC-5 (the check of spec 030 that they stay `#1E1B4B` and differ from `palette.ground` is replaced by the equalities of AC-4 and AC-5); its other assertions are unchanged. A new test "the icon images are the prepared ones" compares each of the four files in `assets/` byte for byte with its copy in `specs/assets/031/` | `.koba/verify.sh` passes; `git grep -c -e "^[[:space:]]*it[.(]" -e "^[[:space:]]*test[.(]" origin/main -- src/appConfig.test.ts` and the same with `HEAD` in place of `origin/main` are run, and the count on `HEAD` is one more |

## Notes

- Copy the four PNG files as they are (`cp`); do not draw, resize or convert them. The SVG files stay in `specs/assets/031/`
- The sizes and margins are those of spec 023: `icon.png` 1024 square with no transparency (RGB); `android-icon-foreground.png` 512 square with the leaf inside the middle 61 percent; `android-icon-background.png` 512 square of one colour; `splash-icon.png` 1024 square, transparent around the leaf
- The outline of the leaf is drawn by the SVG renderer around the body, so the leaf is 1.2 units wider on each side than in spec 023; it stays inside the same margins
- The first build after this change regenerates the native projects, because `app.json` changes; the old launch screen can stay in the simulator's cache until the app is removed and installed again
- No E2E flow is added (see `CLAUDE.md`). The home screen and the launch screen belong to the operating system, so `human_check` covers them

## Decisions for a human

- **Yellow for the icon, the light ground for the launch screen.** The icon stands on `sticker1` so that it is not a pale square among other icons; the launch screen takes `ground` so that it passes into the top screen with no change of colour. Both colours are in the palette of spec 030
- **The monochrome Android icon is not changed:** it has no colour, and the outline of the leaf does not change its shape
- **Android is prepared but not looked at** on a device in this spec
