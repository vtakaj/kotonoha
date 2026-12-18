English | [日本語](006-release-and-signing.ja.md)

# Decision 006: Releases are built on the owner's Mac; Android uses Play App Signing

Status: the decisions were approved by the owner through the merges of the pull requests of specs 026 and 028. The assistant wrote this record from those specs on 2026-12-16; the merge of the pull request that adds this file approves it as a record. Items 1 and 5 were changed by spec 053 (releases from GitHub Actions).

## Decision

1. **Built by the workflow.** For iOS and Android alike, builds and uploads are made by the workflow `.github/workflows/release.yml` when a build number goes up on `main` (spec 053). The steps by hand in `docs/release-ios.md` and `docs/release-android.md` stay as the fallback. EAS is not used
2. **Version numbers.** The first version is 0.9.0. The iOS build number and the Android `versionCode` go up by one for every upload, in a pull request that changes `app.json`
3. **iOS.** The owner enrolled in the Apple Developer Program as an individual. Builds are given out through TestFlight
4. **Android.** Play App Signing is used, with an app signing key that Google generates. The owner holds only the upload key, which was registered for this app by the first upload
5. **No secrets in the repository.** Key files, passwords and the Apple Team ID are kept on the owner's Mac and in the GitHub environment `release`, which only `main` can use. `.gitignore` leaves out `*.keystore`

## Cannot be undone

- An uploaded version and build number (`versionCode`) cannot be reused or lowered (specs 026 and 028)
- Changing the upload key needs a reset requested from Google (spec 028)

## Not decided here

- When to publish in the stores, and what the listings say (#63)
