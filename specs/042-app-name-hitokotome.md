---
id: 042
title: The app is called Hitokotome — the name under the icon and in the header
status: approved           # draft / approved / done (only a human can set approved)
work_item: work-items/042-app-name-hitokotome.md
irreversible: []
issues: [160]
human_check: [on the simulator, the home screen with 「Hitokotome」 in the header and the name under the app icon on the iPhone home screen (the operator attaches screenshots in a comment on the pull request), the points under Decisions for a human]
---

## Purpose

Other apps in the stores are called KOTONOHA. The owner chose the new name Hitokotome (一言目, "the first words"). A learner sees it under the app icon and at the top of the home screen. Run after spec 040 is merged: both change the header row.

## Scope

- In scope: `expo.name` in `app.json`; the header text in `src/App.tsx`; the tests that name the header (`src/App.test.tsx`); the smoke flow (`e2e/smoke.yaml`); the workspace, scheme and archive names in `docs/release-ios.md` and `docs/release-ios.ja.md`
- Out of scope: `expo.slug`, `ios.bundleIdentifier`, `android.package` (the app in App Store Connect and Play stays the same app); the database name `kotonoha.db`; the E2E launch argument `-kotonohaE2eNoDefaultSet`; the signing property names of `plugins/with-release-signing.js`; the repository and its `README.md`; the store listing and App Store Connect (the owner changes the name there); the icon and the leaf; `docs/requirements*`

## The changes

1. **The name under the icon.** `expo.name` in `app.json` is 「Hitokotome」 (was 「kotonoha」). Expo uses it as the iOS display name and the Android label, and for the name of the generated Xcode workspace and scheme
2. **The header.** The text of the header row is 「Hitokotome」 (`accessibilityRole` `header`, the same style: heavy, `fontSize` 24, `palette.text`). Nothing else in the row changes (the leaf, the centring, the gear of spec 040)
3. **The tests.** In `src/App.test.tsx` every `'kotonoha'` that names the header becomes `'Hitokotome'`; the assertions keep their meaning
4. **The smoke flow.** `e2e/smoke.yaml` asserts 「Hitokotome」 instead of 「kotonoha」; nothing else in `e2e/` changes
5. **The release steps.** In `docs/release-ios.md` and `docs/release-ios.ja.md`, `ios/kotonoha.xcworkspace`, `-scheme kotonoha` and `build/kotonoha.xcarchive` become `ios/Hitokotome.xcworkspace`, `-scheme Hitokotome` and `build/Hitokotome.xcarchive`. The steps already regenerate the project with `--clean`

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | `app.json` has `expo.name` 「Hitokotome」, and `expo.slug`, `ios.bundleIdentifier` and `android.package` are as before (`kotonoha`, `com.vtakaj.kotonoha`, `com.vtakaj.kotonoha`) | `src/appConfig.test.ts`: a new test "the app is called Hitokotome" |
| AC-2 | On the list the header is 「Hitokotome」 with role `header`, heavy 24 in `palette.text`; no text 「kotonoha」 is on any screen | `src/App.test.tsx`: the existing tests that name the header, with 'Hitokotome'; a new test "no screen shows kotonoha" (the list, registering, pasting, editing, settings, phrase sets when spec 041 is merged, and practice) |
| AC-3 | `e2e/smoke.yaml` asserts 「Hitokotome」 | `grep -c "assertVisible: 'Hitokotome'" e2e/smoke.yaml` prints 1 and `grep -c "assertVisible: 'kotonoha'" e2e/smoke.yaml` prints 0 |
| AC-4 | The release steps name the new workspace | for each of `docs/release-ios.md` and `docs/release-ios.ja.md` on its own: `grep -c "kotonoha.xcworkspace\|scheme kotonoha\|kotonoha.xcarchive" FILE` prints 0; `grep -c "ios/Hitokotome.xcworkspace" FILE` prints 1, `grep -c "scheme Hitokotome" FILE` prints 1 and `grep -c "build/Hitokotome.xcarchive" FILE` prints 2 |
| AC-5 | The tests of earlier specs still pass. Existing tests change only as change 3 says: every `'kotonoha'` in `src/App.test.tsx`, including the checks that the header is hidden while registering, pasting and practising (`queryByText('kotonoha')`), becomes `'Hitokotome'` | `grep -c "'kotonoha'" src/App.test.tsx` prints no more than the uses inside the test "no screen shows kotonoha"; `npm run test` passes; `git diff --name-only origin/main...HEAD -- 'src/*.test.ts*' 'src/**/*.test.ts*'` prints only `src/App.test.tsx` and `src/appConfig.test.ts` |
| AC-6 | Nothing else changes | `git diff --stat origin/main...HEAD -- src/storage src/Practice.tsx src/Leaf.tsx src/theme.ts src/ui.tsx plugins assets package.json package-lock.json README.md docs/requirements.md docs/requirements.ja.md docs/decisions` prints nothing; `git diff origin/main...HEAD -- e2e` touches only `e2e/smoke.yaml` |

## Notes

- **Precondition.** If `src/Settings.tsx` does not exist (spec 040 not merged), record it and stop

- **The mock.** `design/home.html` and `design/settings.html` show 「Hitokotome」 in the header
- The first build after this change regenerates the native projects; an `ios/` folder from before still holds `kotonoha.xcworkspace` until `npx expo prebuild --clean` (the E2E script takes the first workspace it finds)
- iOS shows about 12 letters under an icon; 「Hitokotome」 has 10
- E2E is outside the gate and not a criterion

## Decisions for a human

- **Only the shown name changes.** The bundle identifier, the package and the slug stay `kotonoha`, so TestFlight and Play keep the same app and the learner's data stays
- **The header reads 「Hitokotome」 with a capital H,** as the owner wrote it in #160
- **The name in App Store Connect and Play Console** (and a subtitle such as "Say your first phrase fast") is set there by the owner; it is not in this repository
