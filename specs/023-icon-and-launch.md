---
id: 023
title: The app icon and the launch screen in the new look
status: done              # draft / approved / done (only a human can set approved)
work_item: work-items/023-icon-and-launch.md
irreversible: [dependencies]   # hard-to-undo decisions (data shape, visibility, authentication, public API, dependencies)
issues: [57]             # numbers of the issues this spec resolves. The pull request closes them when it is merged
human_check: ["The icon on the home screen of the iOS simulator is the green leaf on indigo", "At launch the screen is indigo with the leaf in the middle, not white"]   # what a human has to look at before the merge (the look of a screen, wording). Empty: the machine checks are enough
---

## Purpose

A user finds the app on the home screen by the leaf of its top screen, and sees the same leaf on the app's own indigo while it starts, instead of a white screen.

## Scope

- In scope: the five image files in `assets/`, the launch screen and the Android icon colour in `app.json`, the package `expo-splash-screen`, one new test file
- Out of scope: any screen of the app, a dark and a light variant, an animated launch, the store images (#63), running anything on Android (#59)

The owner chose the drawing (entry A of three, 2026-12-13): the leaf in its 色づいた state, as on the top screen (`src/Leaf.tsx`), in `leafTurned` on `ground` (`src/theme.ts`). The finished images are in `specs/assets/023/`, each with the SVG it was made from.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | The app icon is the prepared image | `cmp specs/assets/023/icon.png assets/icon.png` prints nothing |
| AC-2 | The three Android icon images are the prepared images | `cmp specs/assets/023/android-icon-foreground.png assets/android-icon-foreground.png`, `cmp specs/assets/023/android-icon-background.png assets/android-icon-background.png` and `cmp specs/assets/023/android-icon-monochrome.png assets/android-icon-monochrome.png` each print nothing |
| AC-3 | The image of the launch screen is the prepared image | `cmp specs/assets/023/splash-icon.png assets/splash-icon.png` prints nothing |
| AC-4 | `app.json` sets the launch screen through the config plugin: `expo.plugins` holds one entry whose first element is `expo-splash-screen` and whose second is exactly `{ "backgroundColor": "#1E1B4B", "image": "./assets/splash-icon.png", "imageWidth": 160 }`. The `expo-font` entry is unchanged | `src/appConfig.test.ts`: "the launch screen is the leaf on the ground colour" (reads `app.json`; also asserts that the background colour equals `palette.ground`) |
| AC-5 | The Android adaptive icon stands on the ground colour: `expo.android.adaptiveIcon.backgroundColor` is `#1E1B4B`; its three image paths are unchanged, and `expo.icon` is still `./assets/icon.png` | `src/appConfig.test.ts`: "the icons point at the images in assets" (asserts the four paths and the colour, and that each of the five files exists) |
| AC-6 | `expo-splash-screen` is a dependency in the version of SDK 58: `package.json` lists it under `dependencies` with the range `~58.0.15`, and it is installed | `npm ls expo-splash-screen` prints a line with `expo-splash-screen@58.0.`; `npm ci --dry-run` ends with code 0 |
| AC-7 | Nothing else changes. Outside `.koba/`, `specs/` and `work-items/`, the diff from the base branch holds only `app.json`, `package.json`, `package-lock.json`, the five images in `assets/` and `src/appConfig.test.ts` | `git diff --name-only origin/main...HEAD -- . ":!app.json" ":!package.json" ":!package-lock.json" ":!assets/icon.png" ":!assets/android-icon-foreground.png" ":!assets/android-icon-background.png" ":!assets/android-icon-monochrome.png" ":!assets/splash-icon.png" ":!src/appConfig.test.ts" ":!.koba/**" ":!specs/**" ":!work-items/**"` prints nothing |
| AC-8 | The checks pass, and no test of the base branch is removed or renamed | `.koba/verify.sh` passes; `git diff --name-only origin/main...HEAD -- src ":!src/appConfig.test.ts"` prints nothing (no other file under `src/` changes at all) |

## Notes

- Copy the five PNG files as they are (`cp`); do not draw, resize or convert them. The SVG files stay in `specs/assets/023/` and are not copied
- The launch screen: the Expo documentation for SDK 58 configures it with the config plugin of `expo-splash-screen` (https://docs.expo.dev/versions/latest/sdk/splash-screen/, read 2026-12-13); the package has to be installed for the plugin to be found. Nothing in `src/` imports it: the launch screen hides by itself when the app is drawn
- Install with `npx expo install expo-splash-screen`. If it cannot reach the network from the sandbox (record `2026-12-13-02`), use `npm install expo-splash-screen@~58.0.15`, with a cache folder the sandbox can write (the `--cache` option; this one command may use a variable such as `$TMPDIR` for it), and write a record of `kind: note` that says which command was used. If neither works, stop and write a record of `kind: stopped`
- `imageWidth` is in points; 160 is a proposal of this spec
- The images: `icon.png` is 1024 square with no transparency; the leaf takes the middle. `android-icon-foreground.png` keeps the leaf inside the middle 61 percent (66 of 108 dp), which Android never crops. `android-icon-monochrome.png` is the shape of the leaf with the face cut out
- No E2E flow is added and the run takes no screenshot (see `CLAUDE.md`). The two points of `human_check` cannot be seen in a unit test: the home screen and the launch screen belong to the operating system
- The commands use no variable, pipe or redirect

## Decisions for a human

- `irreversible: [dependencies]`: one new package, `expo-splash-screen`, made by the Expo team for this purpose. It adds native code to the build
- `human_check`: the run does not look at the two points. After the run and before the owner merges, the assistant (the session that started `koba-run`) builds the app from the work branch in the iOS simulator and attaches to the pull request a screenshot of the home screen with the icon and one of the launch screen
- The launch screen is the same in the light and the dark setting of the phone (the app has one palette). `userInterfaceStyle` in `app.json` is not touched
- Android is prepared but not looked at: no Android build exists yet (#59). The three Android images may need another size or margin once they are seen on a device
- The store needs other images (screenshots, a feature graphic); they belong to #63
