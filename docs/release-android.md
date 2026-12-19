# Releasing the Android app to Google Play

## By the workflow

After a pull request that raises `android.versionCode` in `app.json` is merged to `main`, the workflow `.github/workflows/release.yml` builds the signed bundle on a Linux runner and uploads it to the internal testing track with the Google Play Developer API. It can also be started by hand from the Actions tab, which builds both platforms. The workflow runs in the GitHub environment `release`, which only `main` can use and which holds these secrets (names only; the values are never written in the repository):

- `ANDROID_UPLOAD_KEYSTORE_BASE64`: the upload keystore, encoded in base64
- `ANDROID_UPLOAD_STORE_PASSWORD`: the password of the keystore
- `ANDROID_UPLOAD_KEY_PASSWORD`: the password of the upload key
- `PLAY_SERVICE_ACCOUNT_JSON`: the key file (JSON) of the service account that may release this app

Setup outside the repository, done once:

- The Google Cloud project of the service account has the IAM Service Account Credentials API (`iamcredentials.googleapis.com`) and the Google Play Android Developer API enabled.
- The service account has the role "Service Account Token Creator" on itself (`google-github-actions/auth` with `token_format: access_token` makes the token through that API).
- In Play Console, "Users and permissions", the service account has this app under "App permissions" with "Release apps to testing tracks".
- The passwords in the secrets are the values in `~/.gradle/gradle.properties`, registered without spaces around `=` and without a line end.

The upload key is created once, as in step 1 below. The rest of this page is the fallback: the same steps by hand, for when the workflow cannot be used.

## By hand (the fallback)

Run these steps by hand on a Mac with JDK 17 (for `keytool`), the Android SDK and the owner's Google Play Console account. The upload key and its passwords are never kept in the repository: the key is a file outside it, and the passwords go in `~/.gradle/gradle.properties` or in environment variables.

1. Create the upload key once, into a file outside the repository. Use RSA with 2048 bits or more. `keytool` asks for the passwords; type them there instead of putting them on the command line.

   ```sh
   mkdir -p "$HOME/.android-keys"
   keytool -genkeypair -v \
     -storetype PKCS12 \
     -keystore "$HOME/.android-keys/kotonoha-upload.keystore" \
     -alias kotonoha-upload \
     -keyalg RSA -keysize 2048 \
     -validity 9125
   ```

   Keep a backup of the keystore file and its password outside the repository (a password manager, for instance). If the upload key is lost, Google can reset it for the app, but that takes a request to Google Play support.

2. Tell Gradle where the key is. Put the four properties in `~/.gradle/gradle.properties` (not in the project):

   ```properties
   kotonohaUploadStoreFile=/path/to/kotonoha-upload.keystore
   kotonohaUploadStorePassword=<password>
   kotonohaUploadKeyAlias=kotonoha-upload
   kotonohaUploadKeyPassword=<password>
   ```

   Or keep the passwords out of the file and pass them as `ORG_GRADLE_PROJECT_` environment variables for the build:

   ```sh
   export ORG_GRADLE_PROJECT_kotonohaUploadStoreFile="$HOME/.android-keys/kotonoha-upload.keystore"
   export ORG_GRADLE_PROJECT_kotonohaUploadKeyAlias=kotonoha-upload
   read -rs ORG_GRADLE_PROJECT_kotonohaUploadStorePassword && export ORG_GRADLE_PROJECT_kotonohaUploadStorePassword
   read -rs ORG_GRADLE_PROJECT_kotonohaUploadKeyPassword && export ORG_GRADLE_PROJECT_kotonohaUploadKeyPassword
   ```

   If `kotonohaUploadStoreFile` is set but one of the other three is not, the build fails and names the missing one. If `kotonohaUploadStoreFile` is not set, the release build is signed with the debug key, so it runs on a device but Google Play rejects it.

3. Raise `android.versionCode` in `app.json` before each upload. Google Play rejects a version code it has already seen, and a version code can never be reused or lowered. Change `version` only for a new release version.

4. Generate the Android project:

   ```sh
   npx expo prebuild -p android --clean
   ```

5. Build the signed Android App Bundle:

   ```sh
   cd android
   ./gradlew app:bundleRelease
   cd ..
   ```

6. Check that the bundle is signed with the upload key and not with the debug key. The owner name and the fingerprints must be those of the key from step 1:

   ```sh
   keytool -printcert -jarfile android/app/build/outputs/bundle/release/app-release.aab
   ```

7. In Play Console, create the app, then upload `android/app/build/outputs/bundle/release/app-release.aab` to the internal testing track. Keep Play App Signing turned on and let Google generate the app signing key on the first upload. The key from step 1 is then registered as the upload key for this app. Install the app from the internal testing link on a device to check it.

No step uses EAS: do not run `eas` for this app.
