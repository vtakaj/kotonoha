# Releasing the iOS app to TestFlight

Run these steps by hand on a Mac with Xcode and the owner's Apple Developer account signed in to Xcode. The team ID is not kept in any file: put it in a shell variable.

```sh
export TEAM_ID=...   # your Apple Developer team ID
```

1. Raise `ios.buildNumber` in `app.json` before each upload (App Store Connect rejects a build number it has already seen). Change `version` only for a new release version.

2. Generate the iOS project:

   ```sh
   npx expo prebuild -p ios --clean
   ```

3. Archive the Release build:

   ```sh
   xcodebuild archive \
     -workspace ios/Hitokotome.xcworkspace \
     -scheme Hitokotome \
     -configuration Release \
     -archivePath build/Hitokotome.xcarchive \
     -allowProvisioningUpdates \
     DEVELOPMENT_TEAM="$TEAM_ID"
   ```

4. Export the archive and upload it to App Store Connect:

   ```sh
   xcodebuild -exportArchive \
     -archivePath build/Hitokotome.xcarchive \
     -exportOptionsPlist release/ios-export-options.plist \
     -exportPath build/export \
     -allowProvisioningUpdates
   ```

5. When App Store Connect finishes processing, the build appears in TestFlight. No export compliance question is asked, because `ios.config.usesNonExemptEncryption` is `false`.
