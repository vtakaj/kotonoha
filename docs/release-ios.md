# Releasing the iOS app to TestFlight

## By the workflow

After a pull request that raises `ios.buildNumber` in `app.json` is merged to `main`, the workflow `.github/workflows/release.yml` does the steps below: it builds the app on a macOS runner and uploads it to TestFlight. It can also be started by hand from the Actions tab, which builds both platforms. The workflow runs in the GitHub environment `release`, which only `main` can use and which holds these secrets (names only; the values are never written in the repository):

- `ASC_API_KEY_P8`: the App Store Connect API key (the contents of the `.p8` file)
- `ASC_API_KEY_ID`: the ID of that key
- `ASC_API_ISSUER_ID`: the issuer ID of the account
- `APPLE_TEAM_ID`: the Apple Developer team ID

The rest of this page is the fallback: the same steps by hand, for when the workflow cannot be used.

## By hand (the fallback)

Run these steps by hand on a Mac with Xcode and the owner's Apple Developer account signed in to Xcode. The team ID is not kept in any file in the repository: put it in a shell variable.

```sh
export TEAM_ID=...   # your Apple Developer team ID
```

1. Raise `ios.buildNumber` in `app.json` before each upload (App Store Connect rejects a build number it has already seen). Change `version` only for a new release version.

2. Generate the iOS project. Set a UTF-8 locale first so that CocoaPods does not stop on an encoding error:

   ```sh
   export LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8
   npx expo prebuild -p ios --clean
   ```

3. Archive the Release build without signing. A signed archive fails because Xcode cannot create a development profile (the team has no registered devices). Signing happens in the next step, with the distribution certificate.

   ```sh
   xcodebuild archive \
     -workspace ios/Hitokotome.xcworkspace \
     -scheme Hitokotome \
     -configuration Release \
     -destination generic/platform=iOS \
     -archivePath build/Hitokotome.xcarchive \
     CODE_SIGNING_ALLOWED=NO
   ```

4. Make a temporary copy of the export options with the team ID added, then export the archive and upload it to App Store Connect. An unsigned archive carries no team, so without the team ID the export fails with "No Team Found in Archive". Keep the copy outside the repository, in `$TMPDIR`.

   ```sh
   OPTS="$TMPDIR/ios-export-options.plist"
   cp release/ios-export-options.plist "$OPTS"
   /usr/libexec/PlistBuddy -c "Add :teamID string $TEAM_ID" "$OPTS"
   xcodebuild -exportArchive \
     -archivePath build/Hitokotome.xcarchive \
     -exportOptionsPlist "$OPTS" \
     -exportPath build/export \
     -allowProvisioningUpdates
   ```

   The upload is done when the output ends with `Uploaded Hitokotome` and `** EXPORT SUCCEEDED **`. If `build/Hitokotome.xcarchive` is left from an earlier run, delete it first or archive under another name.

5. When App Store Connect finishes processing, the build appears in TestFlight. No export compliance question is asked, because `ios.config.usesNonExemptEncryption` is `false`.
