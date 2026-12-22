English | [日本語](store-privacy.ja.md)

# Answers for the store declarations (privacy, age rating, encryption)

The answers to give both stores at submission, and what they rest on, for the app as of December 22, 2026. They agree with the [privacy policy](privacy-policy.md). When the app's features change (above all cloud or sharing features, R-24 and R-25), this page and the policy are reviewed together.

"Not confirmed" marks a point the official pages did not settle, to be checked on the submission screens.

## What the app does

| Feature | What it uses | Effect on the declarations |
|---|---|---|
| Phrases, practice records and settings | `expo-sqlite` (a database on the device, `src/storage/database.ts`) | Never leaves the device, so it is not "collected" |
| Notifications | `expo-notifications`, with `enableRemoteNotifications: false` in `app.json`; scheduled on the device only (`src/dailyNotice.ts`) | No outside server |
| Share menu | `expo-share-intent` (received text is kept on the device) | Never leaves the device |
| Speech | `expo-speech` (the device's speech synthesis) | No microphone |
| Network | None (no `fetch` or other call to an outside URL in `src/`) | — |
| Advertising, analytics, crash reporting | None (no such package in `dependencies` of `package.json`) | — |
| Accounts | None | — |

## Apple: App Privacy

- **Answer: no data collected.** No tracking.
- **Basis:** Apple defines "collect" as sending data off the device so that it can be accessed for longer than needed to serve the request in real time; data processed only on the device need not be disclosed. (Official: https://developer.apple.com/app-store/app-privacy-details/ )
- **Privacy policy URL:** required (same page). Use the URL of `docs/privacy-policy.ja.md` for the Japanese listing and of `docs/privacy-policy.md` for the English one.
- **Agreement with the privacy manifest:** the `ios/ShareExtension/PrivacyInfo.xcprivacy` that `npx expo prebuild --platform ios` writes for the share menu (its content is `getPrivacyInfoContent()` in `plugin/build/ios/writeIosShareExtensionFiles.js` of `expo-share-intent`) collects nothing (`NSPrivacyCollectedDataTypes: []`) and does not track (`NSPrivacyTracking: false`), which agrees with the answer. The manifest of the app itself is written at `pod install` and has not been checked (not confirmed).

## Google: Data safety

- **Answer: no data collected, no data shared.**
- **Basis:** Google defines "collect" as sending data from the app off the device; data processed only on the device need not be disclosed. An app that collects nothing still submits the form and links a privacy policy. (Official: https://support.google.com/googleplay/android-developer/answer/10787469 )
- **Questions on encryption in transit and deletion:** expected to appear only when collection or sharing is answered "yes" (not confirmed). If they appear, answer them on the basis that nothing is sent.
- **Privacy policy:** a link is required both on the store listing and inside the app, even for an app that handles no personal data. (Official: https://support.google.com/googleplay/android-developer/answer/9859455 ) The link inside the app is not there yet (it goes on the settings screen, with #475 and #478).

## Apple: age rating

- **Answer:** "no" to every feature question (user-generated content, social media, messaging and chat, location sharing, advertising, unrestricted web access), and "none" for mature themes, medical content, sexual content, violence and chance-based elements.
- **Basis:** Apple's user-generated content means content made by users and distributed widely. The user's own phrases are shown to no other user, so they are not; text received from the share menu is not given to anyone else either (not stated by Apple; not confirmed). (Official: https://developer.apple.com/help/app-store-connect/reference/age-ratings )
- **Expected:** 4+ (the value Apple gives is not confirmed).

## Google: content rating (the IARC questionnaire)

- **Answer:** a category for education or reference; no interaction between users and no content made by users shown to others; "no" to violence and the other content questions.
- **Basis:** new apps, and updates that change the content, must answer; inaccurate answers can lead to removal or suspension. (Official: https://support.google.com/googleplay/android-developer/answer/9859655 ) The category names and the exact questions are not on the official page and are to be checked in Play Console (not confirmed).
- **Expected:** suitable for all ages (not confirmed).

## Apple: export compliance (encryption)

- **Answer:** no encryption that is not exempt. `ios.config.usesNonExemptEncryption: false` in `app.json` sets `ITSAppUsesNonExemptEncryption` to `NO` in Info.plist, which skips the question at each submission.
- **Basis:** the app makes no network calls and does no encryption of its own. Apple says that when no documentation is needed, setting Info.plist avoids answering at every submission, and that the developer is responsible for a wrong judgement. (Official: https://developer.apple.com/help/app-store-connect/manage-app-information/overview-of-export-compliance )
- **Annual self-classification report to the US:** expected not to be needed. The report applies to encryption items self-classified as mass market (BIS: https://www.bis.gov/learn-support/encryption-controls/mass-market ), and the app has no encryption of its own. No official page saying directly that no report is needed was found (not confirmed).

## Contacts the stores require

| Item | Apple | Google |
|---|---|---|
| Privacy policy URL | Required | Required (listing and in the app) |
| Support URL | Required; must lead to real contact information (official: https://developer.apple.com/help/app-store-connect/reference/app-information/platform-version-information ) | Optional |
| Email address | — | Required (official: https://support.google.com/googleplay/android-developer/answer/9859152 ) |

The support URL is `docs/support.ja.md` for the Japanese listing and `docs/support.md` for the English one. The email address is decided on #478.

## To check on the screens before submitting

1. Apple's export compliance question and how the exemption is handled.
2. The category names and the questions of the IARC questionnaire.
3. Whether Data safety asks about encryption and deletion.
