---
id: 026
title: iOS release settings for TestFlight
status: done              # draft / approved / done (only a human can set approved)
work_item: work-items/026-testflight-settings.md
irreversible: ["The version 0.9.0 and build numbers uploaded to App Store Connect cannot be reused or lowered"]
issues: [62]
human_check: ["The owner installs the build from TestFlight on their iPhone and opens it (stated in a comment on the pull request)"]
---

## Purpose

The owner can archive a signed Release build on their Mac and upload it to App Store Connect, so that the app reaches their iPhone through TestFlight without a manual export compliance answer.

## Scope

- In scope: `app.json` (`version`, `ios.buildNumber`, `ios.config.usesNonExemptEncryption`), an export options file `release/ios-export-options.plist`, the release steps in `docs/release-ios.md` and `docs/release-ios.ja.md`, a unit test of the settings
- Out of scope: updating R-11 and R-14 in `docs/requirements.md` (the owner changes that document after checking the build), the archive and the upload themselves (done by hand with the owner's account), EAS, Android, the store listing (#63), the team ID in any file

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | `app.json` has `expo.version` `0.9.0`, `expo.ios.buildNumber` the string `1`, and `expo.ios.config.usesNonExemptEncryption` `false`; `expo.ios.bundleIdentifier` stays `com.vtakaj.kotonoha` | A unit test in `src/appConfig.test.ts` that reads `app.json` and asserts the four values; `npx expo config --type introspect` shows `ios.infoPlist.ITSAppUsesNonExemptEncryption` as `false` (the verifier runs it) |
| AC-2 | `release/ios-export-options.plist` is a property list with `method` `app-store-connect`, `destination` `upload`, `signingStyle` `automatic`, and no `teamID` key | The verifier runs `plutil -lint release/ios-export-options.plist` on macOS and it passes (CI runs on Linux and does not run it), and a unit test in `src/appConfig.test.ts` reads the file and asserts the three values and that the text has no `teamID` |
| AC-3 | `docs/release-ios.md` gives the steps in order: `npx expo prebuild -p ios --clean`, `xcodebuild archive` of the workspace with scheme `kotonoha`, configuration `Release`, `-allowProvisioningUpdates` and the team passed as a shell variable, written `DEVELOPMENT_TEAM="$TEAM_ID"`, then `xcodebuild -exportArchive` with `release/ios-export-options.plist`; it says to raise `ios.buildNumber` before each upload. `docs/release-ios.ja.md` says the same in Japanese | The verifier checks that `docs/release-ios.md` holds, in this order, `expo prebuild -p ios --clean`, `xcodebuild archive`, `xcodebuild -exportArchive`, and holds `-scheme kotonoha`, `-configuration Release`, `-allowProvisioningUpdates`, `DEVELOPMENT_TEAM="$TEAM_ID"`, `release/ios-export-options.plist` and `buildNumber`; `docs/release-ios.ja.md` holds the same command strings and flags in the same order (commands are not translated), and the verifier reads its prose against the English |
| AC-4 | No file in the change contains an Apple team ID, an email address or an absolute path under a home folder. The existing bundle identifier `com.vtakaj.kotonoha` is allowed | Each of `git diff -G "/Users/" --name-only origin/main...HEAD`, `git diff -G "/home/" --name-only origin/main...HEAD`, `git diff -G "DEVELOPMENT_TEAM=[A-Z0-9]" --name-only origin/main...HEAD`, `git diff -G "<key>teamID" --name-only origin/main...HEAD -- release`, `git diff -G "@[A-Za-z0-9-]*[.][A-Za-z]" --name-only origin/main...HEAD` prints nothing |
| AC-5 | No existing test is removed or renamed | The verifier reads `git diff origin/main...HEAD -- src` and finds no removed line that starts a test (`test(`, `test.each`, `it(`, `describe(`) |
| AC-6 | The checks pass | `.koba/verify.sh` passes |
| AC-7 | In `app.json`, nothing outside `expo.version` and `expo.ios` changes: the `expo.android` block is as on the base branch and gains no `versionCode`. The shared `expo.version` also becomes Android's `versionName`, which is accepted | A unit test in `src/appConfig.test.ts` asserts that `expo.android` has no `versionCode`; the verifier checks that `expo.android` deep-equals the one in `git show origin/main:app.json` that no top-level key of `expo` other than `version` and `ios` differs, and that inside `expo.ios` only `buildNumber` and `config` differ |

## Decisions for a human

- None. The owner chose 0.9.0 for the first TestFlight version, App Store Connect setup, and individual enrollment on 2026-12-14
