---
id: 110
title: A text shared from another app becomes a phrase of 自分のフレーズ, and 意味を足す opens on it
status: done                 # draft / approved / done (only a human can set approved)
work_item: work-items/110-share-phrase.md
irreversible: []
issues: [390]
human_check: [before a release, the owner makes in the Apple Developer portal the App ID com.vtakaj.kotonoha.share-extension and the App Group group.com.vtakaj.kotonoha, and turns App Groups on for both App IDs; then, on a phone with a new build from TestFlight, shares a sentence from Safari to Hitokotome, sees 意味を足す open with that sentence as the English, adds the meaning and practises it]
---

## Purpose

#390, R-34: the owner wants to keep an English sentence met in another app (Safari, a news app, a chat) without typing it again. The owner decided on the issue (2026-12-22): the whole text becomes the English, the Japanese stays empty, the 意味を足す screen adds the meaning and may correct the English, the phrase goes to 自分のフレーズ, and the same text again only says 「もうあります」. The owner approved the native dependencies (an iOS Share Extension and an Android intent filter).

## Scope

- In scope: `package.json`, `package-lock.json`, `app.json`, `src/App.tsx`, `src/App.test.tsx`, `src/appConfig.test.ts`, `src/shareIntake.ts` (new)
- Out of scope: the database schema (a phrase with no Japanese is stored with `native` empty, which the table allows); `plugins/with-release-signing`; the release workflow; `docs/`; `e2e/`; every other file

## The change

The change is exactly what `work-items/110-share-phrase.patch` makes, on top of specs 105 to 109: apply it with `git apply work-items/110-share-phrase.patch` and change nothing else. The patch applies only once the implementations of specs 105, 106, 107, 108 and 109 are merged into main; if it does not apply, stop and write a record instead of changing it. In words:

1. **Dependency** (`package.json`, `package-lock.json`): `expo-share-intent ^9.0.0`, added with `npx expo install` (its own dependencies, such as `expo-linking`, come with it in the lock). **App config** (`app.json`): `"scheme": "kotonoha"`, through which the extension hands the text to the app, and the plugin `["expo-share-intent", { "iosActivationRules": { "NSExtensionActivationSupportsText": true, "NSExtensionActivationSupportsWebURLWithMaxCount": 1 }, "androidIntentFilters": ["text/*"] }]` before the release signing plugin, which stays last. On prebuild the plugin adds the iOS target `ShareExtension` (bundle id `com.vtakaj.kotonoha.share-extension`) and the App Group `group.com.vtakaj.kotonoha` to both targets, and an intent filter for text to the main activity of Android. No team id is written in the repository.
2. **Reading a share** (`src/shareIntake.ts`): `useSharedText` gives the text of the latest share (on iOS a URL alone comes as `webUrl`, taken when there is no text) and clears it in the library once taken. `sharedEnglish` makes spaces and line breaks in a row one space and cuts the ends. `alreadyThere` compares that with the English of every phrase, case kept, as the paste of spec 012 does.
3. **Saving** (`src/App.tsx`): the shared text is kept by the app until nothing is being written or practised (the same `busy` as a tapped notification), then: an empty text does nothing; the settings, the contents of a set and フレーズ集 close and home shows; the same English as any phrase on the device (自分のフレーズ or a bundled set) adds nothing and shows 「もうあります」 above the practice button for 4 seconds (`SHARE_MESSAGE_MS`); otherwise the phrase is added to 自分のフレーズ with no Japanese and its edit screen opens. When the save fails, home shows 「追加できませんでした」 for the same time and nothing opens.
4. **意味を足す** (`src/App.tsx`): the edit screen of a phrase with no Japanese has the title 「意味を足す」 instead of 「フレーズを直す」. It may be saved with the Japanese still empty; the English may not be empty (「学習中の言語を入力してください」). Once the Japanese is saved, the screen is 「フレーズを直す」 again.
5. **Practice** (`src/App.tsx`): a phrase with no Japanese is left out of practice (it has no question to show) until its meaning is added.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/110-share-phrase.patch` succeeds on the branch |
| AC-2 | The only new direct dependency is `expo-share-intent` | `git diff origin/main...HEAD -- package.json` adds only the line of `expo-share-intent` |
| AC-3 | The native config has the share extension's App Group and the URL scheme, and no push | `npx expo config --type introspect --json` is saved as `.koba/evidence/110/introspect.json`; in it `ios.entitlements["com.apple.security.application-groups"]` contains `group.com.vtakaj.kotonoha`, `ios.entitlements` has no key `aps-environment`, and `ios.infoPlist.CFBundleURLTypes` has a `CFBundleURLSchemes` that contains `kotonoha` |
| AC-4 | A share, 意味を足す, the duplicate check, the wait and practice behave as above | the tests listed below pass |
| AC-5 | The tests catch a duplicate that is added again, and a share that cuts into practice | (a) In the working tree, change `if (alreadyThere(english, existing.map((p) => p.target))) {` in `src/App.tsx` to `if (false) {` and run `npx jest src/App.test.tsx -t "the same text shared again says"`; (b) change `if (pendingShare === null \|\| !loaded \|\| busy \|\| shareSaving) return;` in `src/App.tsx` to `if (pendingShare === null \|\| !loaded \|\| shareSaving) return;` and run `npx jest src/App.test.tsx -t "a share during practice waits"`. Record in `.koba/evidence/110/` both Jest outputs, each of which must show that test failing; then undo both changes |
| AC-6 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/110-share-phrase.md`, `work-items/110-share-phrase.md`, `work-items/110-share-phrase.patch`, and files under `.koba/evidence/110/` |
| AC-7 | The checks pass, with 12 more tests | `.koba/verify.sh` passes; the `Tests:` line of `npx jest` shows the total on `git merge-base origin/main HEAD` plus 12 |

New tests (12):
  - `src/App.test.tsx` › "a phrase from the share menu (R-34, #390) › a share saves the text as the English, with no Japanese, in 自分のフレーズ, and opens 意味を足す on it"
  - `src/App.test.tsx` › "a phrase from the share menu (R-34, #390) › on 意味を足す the meaning is added and the English is corrected, and the phrase can then be practised"
  - `src/App.test.tsx` › "a phrase from the share menu (R-34, #390) › the Japanese may stay empty; the English may not; a phrase with no Japanese is not practised"
  - `src/App.test.tsx` › "a phrase from the share menu (R-34, #390) › the same text shared again says 「もうあります」 and saves nothing; the message goes after a few seconds"
  - `src/App.test.tsx` › "a phrase from the share menu (R-34, #390) › a phrase registered by hand, or in a bundled set, counts as already there; another case is another phrase"
  - `src/App.test.tsx` › "a phrase from the share menu (R-34, #390) › an empty share, or one of spaces only, does nothing"
  - `src/App.test.tsx` › "a phrase from the share menu (R-34, #390) › a URL alone, which iOS gives as webUrl with no text, is the English"
  - `src/App.test.tsx` › "a phrase from the share menu (R-34, #390) › a share during practice waits: the practice goes on, and 意味を足す opens when it ends"
  - `src/App.test.tsx` › "a phrase from the share menu (R-34, #390) › a share while a phrase is being typed waits, so what is typed is kept"
  - `src/App.test.tsx` › "a phrase from the share menu (R-34, #390) › a share from the settings goes home and opens 意味を足す there"
  - `src/App.test.tsx` › "a phrase from the share menu (R-34, #390) › when the save fails, home says so and nothing opens"
  - `src/appConfig.test.ts` › "app.json › the share menu adds a phrase: expo-share-intent takes text and URLs, and the app has its URL scheme"

Existing tests that change (1):
  - `src/appConfig.test.ts` › "app.json › the release signing plugin is the last plugin and the others are unchanged": the expected plugins gain the entry of expo-share-intent.

`src/App.test.tsx` also gains, outside any test, `jest.mock('expo-share-intent', …)` with an `afterEach` that empties it (as `expo-notifications` is mocked; without it every test that renders `App` fails), and a hook `mockBeforePhraseAdd` in the existing mock of `./storage/phraseRepository`, reset in the existing `afterEach`, through which one test makes the add fail. No other existing test changes.

(A prototype was made before writing this spec, on origin/main a8adab2 with the patches of specs 105 to 109 applied (736 tests): with the patch, `npx tsc --noEmit` and `npx oxlint --deny-warnings src` print no error and `npx jest` passes 748 tests, 736 + 12. On the iOS simulator, with a new native build, sharing https://example.com from Safari showed Hitokotome in the share sheet and opened 意味を足す with `https://example.com/` as the English; sharing it again showed 「もうあります」 on its own line above the practice button. The two changes of AC-5 were made and each made its test fail.)

## Decisions for a human

- **The owner's work in the Apple Developer portal comes before a release:** the App ID `com.vtakaj.kotonoha.share-extension`, the App Group `group.com.vtakaj.kotonoha`, and App Groups on both App IDs. The plugin always adds the App Group; it has no option to leave it out.
- **The release signing with the extension is not checked.** Whether the current release (archive with `CODE_SIGN_ALLOWED=NO`, then signing at export) signs the extension and the App Group correctly is known only from a TestFlight build. If it fails, `plugins/with-release-signing` needs a follow-up spec.
- **The name in the iOS share sheet is the plugin's default, 「Hitokotome - Share Extension」.** Its option `iosShareExtensionName` also names the native target and its folder, and 「Hitokotome」 would be the same name as the app's own target.
- **Android is not built or checked on a device.**
- **The duplicate check keeps case:** 「US」 and 「us」 are two phrases, as the paste of spec 012 has it.
- **Only text and one URL are taken;** images and files are not shared to the app.
- **A share while something is being written or practised waits** until it ends, then opens 意味を足す; it does not cut in.
- **A phrase with no Japanese is not practised,** and is not counted in today's amount, until its meaning is added. How it looks in the list of 自分のフレーズ in フレーズ集 is not tested or checked.
- **A new native build is needed** before the owner can see this on a phone.
