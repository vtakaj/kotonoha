# Work item 056: Version and build number in the app

## Request

On 2026-12-19, asked whether the dashboard (spec 051) is on the phone, the owner said the app shows no build number, so there is no way to tell.

## What we know

- The version (`expo.version`, 0.9.0) and the build numbers (`expo.ios.buildNumber`, `expo.android.versionCode`, 6) are in `app.json`, and the release workflow builds from it.
- `expo-constants` is installed only through `expo`, not in `package.json`; adding a dependency is the owner's call, and a JSON import of `app.json` needs none.
- The settings screen (`src/Settings.tsx`) has one setting and room below it.

## Decisions

1. Show it on the settings screen, at the bottom, in the soft text style: 「バージョン 0.9.0（ビルド 6）」.
2. Read `app.json` directly; no new dependency.
