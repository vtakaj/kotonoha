---
id: 056
title: The settings screen shows the version and the build number
status: done                 # draft / approved / done (only a human can set approved)
work_item: work-items/056-version-in-settings.md
irreversible: []
issues: []
human_check: [on the simulator, the settings screen with the new line at the bottom (the operator attaches a screenshot in a comment on the pull request)]
---

## Purpose

The owner can tell which build is on a phone (TestFlight or Play's internal testing) by opening 設定, without asking which build has which change.

## Scope

- In scope: `src/Settings.tsx`; a new `src/appVersion.ts` and `src/appVersion.test.ts`; `src/App.test.tsx` (the tests "the settings screen" and "a failed save of the delay", change 3)
- Out of scope: `app.json`; the dashboard and other screens; a new npm dependency (`expo-constants` and `expo-application` are not used)

## The changes

1. **Where the numbers come from.** `src/appVersion.ts` imports `app.json` (a JSON import; `resolveJsonModule` is already on through `expo/tsconfig.base`) and exports `versionLabel(os: string): string`. It returns `バージョン {expo.version}（ビルド {n}）`, where `n` is `expo.ios.buildNumber` for `ios` and `expo.android.versionCode` for `android`; for any other value it returns `バージョン {expo.version}`. The bundle is built from the same `app.json` that the release workflow reads, so the line matches the uploaded build
2. **The line.** At the bottom of the settings screen, below the hint 「日本語が出てから、英語が流れはじめるまで。」 and below 「保存できませんでした」 when that shows, one `Text` with `versionLabel(Platform.OS)`, testID `app-version`, in the style `type.soft`, centered. It is not a button
3. **The existing tests.** "the settings screen" in `src/App.test.tsx` gains, at its end, the checks of AC-2. "a failed save of the delay" gains, at its end, a check that 「保存できませんでした」 comes before `app-version` in the tree. No other line of those tests changes

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | The label follows change 1 for each platform | `src/appVersion.test.ts`: "the label names the version and the build of each platform" reads `app.json` with `fs`, and asserts `versionLabel('ios')` is `バージョン ${version}（ビルド ${buildNumber}）`, `versionLabel('android')` is `バージョン ${version}（ビルド ${versionCode}）`, and `versionLabel('web')` is `バージョン ${version}` |
| AC-2 | The settings screen shows the line | `src/App.test.tsx`: "the settings screen" asserts `screen.getByTestId('app-version')` has the text `versionLabel(Platform.OS)` and the style `{ ...type.soft, textAlign: 'center' }`, its `accessibilityRole` is not `button` and it has no `onPress`, and (with `treeOrder()`) the hint 「日本語が出てから、英語が流れはじめるまで。」 comes before it; "a failed save of the delay" asserts 「保存できませんでした」 comes before it |
| AC-3 | No new dependency | `git diff origin/main...HEAD -- package.json package-lock.json` prints nothing; `grep -c "expo-constants\|expo-application" src/appVersion.ts src/Settings.tsx` prints 0 for each file |
| AC-4 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only `src/Settings.tsx`, `src/appVersion.ts`, `src/appVersion.test.ts`, `src/App.test.tsx`, `specs/056-version-in-settings.md`, `work-items/056-version-in-settings.md`, and files under `.koba/evidence/056/` |
| AC-5 | The checks pass | `.koba/verify.sh` passes |

## Decisions for a human

- None (2026-12-19: the owner could not tell which build was on the phone; the assistant chose the settings screen and the text 「バージョン 0.9.0（ビルド 6）」)
