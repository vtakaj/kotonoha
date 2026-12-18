# Work item 053: Releases from GitHub Actions

## Request

On 2026-12-19 the owner found releasing by hand tiresome (merge the build-number pull request, upload the Android bundle in Play Console, run the iOS script in a terminal) and chose GitHub Actions. The owner created the environment `release` (only `main`) and registered its secrets.

## What we know

- Decision 006 says builds come from the owner's Mac, and leaves "building or uploading from CI" open.
- `docs/release-ios.md` and `docs/release-android.md` hold the steps that worked for builds 3 to 5: an unsigned archive, then an export that signs and uploads with a team ID; Gradle properties `kotonohaUpload*` for the upload key.
- Secrets in the environment `release` (names given to the owner): `ASC_API_KEY_P8`, `ASC_API_KEY_ID`, `ASC_API_ISSUER_ID`, `APPLE_TEAM_ID`, `PLAY_SERVICE_ACCOUNT_JSON`, `ANDROID_UPLOAD_KEYSTORE_BASE64`, `ANDROID_UPLOAD_STORE_PASSWORD`, `ANDROID_UPLOAD_KEY_PASSWORD`. The assistant could not list them (the listing was not allowed); a missing one shows up in the first run.
- The App Store Connect key was created with the Admin role, so that the export can use cloud-managed distribution signing (not confirmed that a lower role fails).
- The service account was invited in Play Console with release rights to testing tracks for this app.
- The repository is public; the environment keeps the secrets away from pull requests.

## Decisions

1. Trigger on `app.json` changes on `main`, and build only the platform whose number changed.
2. Upload to Play with the REST API and `google-github-actions/auth`, not with a third-party upload action.
3. Keep the steps by hand as the fallback.
