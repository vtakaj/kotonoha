# Evidence: spec 026 iOS release settings for TestFlight

- Verification: passed (exit code 0)
- Verifier's verdict: pass
- Human approval: required (`app.json`, matched by the `app.json` rule in result.json)
- koba version: v0.11.0
- Date and time: 2026-12-16T04:34:18.901Z

## Cross-check of acceptance criteria

| ID | Criterion | What was checked | Verdict | Basis |
|---|---|---|---|---|
| AC-1 | `app.json` version `0.9.0`, `ios.buildNumber` `"1"`, `ios.config.usesNonExemptEncryption` `false`, bundleIdentifier still `com.vtakaj.kotonoha` | The new test in `src/appConfig.test.ts`; the verifier ran `npx expo config --type introspect` | met | The test "the iOS release settings are set for TestFlight" checks all four values exactly with `toBe`. Introspect gives `ITSAppUsesNonExemptEncryption: false` (and `CFBundleShortVersionString 0.9.0`, `CFBundleVersion 1`). The suite re-run passed (5/5). |
| AC-2 | The export options plist has `method` app-store-connect, `destination` upload, `signingStyle` automatic, and no `teamID` | `plutil -lint`, the new test, and the file | met | `release/ios-export-options.plist: OK`. The test checks the three values and `not.toContain('teamID')`. The file has only those three keys. |
| AC-3 | `docs/release-ios.md` and `docs/release-ios.ja.md` list the steps in order with the required flags and the buildNumber note | Both files in the diff | met | Both follow this order: `npx expo prebuild -p ios --clean`, then `xcodebuild archive` (`-scheme kotonoha`, `-configuration Release`, `-allowProvisioningUpdates`, `DEVELOPMENT_TEAM="$TEAM_ID"`), then `xcodebuild -exportArchive` with `release/ios-export-options.plist`. Step 1 says to raise `ios.buildNumber` before each upload. The Japanese prose matches the English step for step, and the commands are the same. |
| AC-4 | No team ID, email address or home-folder path in the change | The five `git diff -G ... origin/main...HEAD` commands | met | All five printed nothing. `origin/main` = `main` = 58b4a5f. |
| AC-5 | No existing test removed or renamed | Removed lines that start a test in `git diff origin/main...HEAD -- src` | met | No matches. The diff to `src` only adds lines. |
| AC-6 | `.koba/verify.sh` passes | `verify.log`, `result.json`, and a re-run of `npm run verify` | met | Lint, type check and unit tests pass: 14 suites, 218 tests. `result.json` has `ok: true` and `head` matching HEAD f356600. E2E was skipped, which the project rules allow. |
| AC-7 | Only `expo.version` and `expo.ios` change. `expo.android` stays as on the base branch and has no `versionCode` | The new test, and a deep comparison against `git show origin/main:app.json` | met | `android equal true`. The only top-level keys that differ are `version` and `ios`. Inside `ios`, only `buildNumber` and `config` differ. The test "the Android block has no versionCode" passes. |

## Files touched

- `app.json` (changed)
- `docs/release-ios.ja.md` (added)
- `docs/release-ios.md` (added)
- `release/ios-export-options.plist` (added)
- `src/appConfig.test.ts` (changed: three tests added)
- Changes not in the spec: no. `docs/requirements.md` was not touched, as the spec requires
- Changes to tests or verification settings: no. `.koba/`, `package.json`, `tsconfig.json`, `.github` and the lint settings are unchanged. The test file only gained three tests, with no `.skip` or `.only`

## Screenshots

None (the spec asks for none; E2E is off the gate).

## Verifier's findings

- Weak tests: none that block the merge. In AC-2, the test reads values from the plist with a regex instead of parsing the file. `plutil -lint` makes up for this on macOS, but CI on Linux does not run it
- Points that could not be checked from the evidence: none
- Conditional instructions in the spec: none. The spec has no "if X cannot be done, do Y" instruction

## Things for a human to check

- From the spec's `human_check`: the owner installs the build from TestFlight on their iPhone, opens it, and says so in a comment on the pull request
- Uploading version 0.9.0 with build number 1 cannot be undone (from the spec's `irreversible` list). Check the version before the first upload
- `result.json` flags `app.json` for human review
- The archive and upload steps in `docs/release-ios.md` have not actually been run. Only the owner's account can confirm they work

## Follow-ups

- None
