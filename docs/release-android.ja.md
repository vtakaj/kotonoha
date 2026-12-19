# AndroidアプリをGoogle Playにリリースする

## ワークフローで出す

`app.json`の`android.versionCode`を上げるPRを`main`にマージすると、ワークフロー`.github/workflows/release.yml`がLinuxのランナーで署名済みのバンドルを作り、Google Play Developer APIで内部テストのトラックにアップロードする。Actionsのタブから手で起動することもでき、その場合はiOSとAndroidの両方を作る。ワークフローはGitHubのenvironment `release`で動く。このenvironmentは`main`だけが使え、次のシークレットを持つ（名前だけを書く。値はリポジトリに書かない）。

- `ANDROID_UPLOAD_KEYSTORE_BASE64`：アップロードキーのキーストアをbase64にしたもの
- `ANDROID_UPLOAD_STORE_PASSWORD`：キーストアのパスワード
- `ANDROID_UPLOAD_KEY_PASSWORD`：アップロードキーのパスワード
- `PLAY_SERVICE_ACCOUNT_JSON`：このアプリをリリースできるサービスアカウントのキーファイル（JSON）

リポジトリの外の設定（一度だけ）：

- サービスアカウントのGoogle Cloudプロジェクトで、IAM Service Account Credentials APIとGoogle Play Android Developer APIを有効にする。
- サービスアカウント自身に対して、ロール「Service Account Token Creator」を付ける（`token_format: access_token`を使う`google-github-actions/auth`は、このAPIでトークンを作る）。
- Play Consoleの「Users and permissions」で、サービスアカウントにこのアプリを「App permissions」で加え、「Release apps to testing tracks」を付ける。
- シークレットのパスワードは`~/.gradle/gradle.properties`の値にし、`=`の前後に空白を入れず、改行も入れない。

アップロードキーは、下の手順1のとおり一度だけ作る。このページの残りは代わりの手順である。ワークフローが使えないときに、同じことを手作業で行う。

## 手作業で出す（代わりの手順）

JDK 17（`keytool`用）、Android SDK、オーナーのGoogle Play ConsoleアカウントがあるMacで、次の手順を手作業で実行する。アップロードキーとそのパスワードはリポジトリに置かない。キーはリポジトリの外のファイルに置き、パスワードは`~/.gradle/gradle.properties`か環境変数に書く。

1. アップロードキーをリポジトリの外のファイルに、一度だけ作る。鍵はRSAで、2048ビット以上にする。`keytool`がパスワードを尋ねるので、コマンドラインに書かずにそこで入力する。

   ```sh
   mkdir -p "$HOME/.android-keys"
   keytool -genkeypair -v \
     -storetype PKCS12 \
     -keystore "$HOME/.android-keys/kotonoha-upload.keystore" \
     -alias kotonoha-upload \
     -keyalg RSA -keysize 2048 \
     -validity 9125
   ```

   キーストアのファイルとそのパスワードのバックアップを、リポジトリの外（たとえばパスワードマネージャー）に取っておく。アップロードキーをなくしたときは、Googleがアプリのアップロードキーをリセットできる。ただしGoogle Playサポートへの依頼が要る。

2. Gradleにキーの場所を教える。4つのプロパティを`~/.gradle/gradle.properties`（プロジェクトの中ではない）に書く。

   ```properties
   kotonohaUploadStoreFile=/path/to/kotonoha-upload.keystore
   kotonohaUploadStorePassword=<password>
   kotonohaUploadKeyAlias=kotonoha-upload
   kotonohaUploadKeyPassword=<password>
   ```

   パスワードをファイルに書きたくないときは、ビルドの間だけ`ORG_GRADLE_PROJECT_`環境変数で渡す。

   ```sh
   export ORG_GRADLE_PROJECT_kotonohaUploadStoreFile="$HOME/.android-keys/kotonoha-upload.keystore"
   export ORG_GRADLE_PROJECT_kotonohaUploadKeyAlias=kotonoha-upload
   read -rs ORG_GRADLE_PROJECT_kotonohaUploadStorePassword && export ORG_GRADLE_PROJECT_kotonohaUploadStorePassword
   read -rs ORG_GRADLE_PROJECT_kotonohaUploadKeyPassword && export ORG_GRADLE_PROJECT_kotonohaUploadKeyPassword
   ```

   `kotonohaUploadStoreFile`だけを設定して残りの3つのどれかを設定しないと、ビルドが失敗し、足りないプロパティの名前が出る。`kotonohaUploadStoreFile`を設定しないと、リリースビルドはデバッグキーで署名される。端末では動くが、Google Playには受け付けられない。

3. アップロードのたびに、先に`app.json`の`android.versionCode`を上げる。Google Playは、すでに見たバージョンコードを拒否する。バージョンコードは再利用も引き下げもできない。`version`は、リリースのバージョンを変えるときだけ変える。

4. Androidプロジェクトを生成する。

   ```sh
   npx expo prebuild -p android --clean
   ```

5. 署名済みのAndroid App Bundleをビルドする。

   ```sh
   cd android
   ./gradlew app:bundleRelease
   cd ..
   ```

6. バンドルがデバッグキーではなくアップロードキーで署名されているか確認する。所有者名とフィンガープリントが、手順1で作ったキーのものと一致するはずである。

   ```sh
   keytool -printcert -jarfile android/app/build/outputs/bundle/release/app-release.aab
   ```

7. Play Consoleでアプリを作り、`android/app/build/outputs/bundle/release/app-release.aab`を内部テストトラックにアップロードする。Play App Signingはオンのままにし、最初のアップロードでGoogleにアプリ署名鍵を生成させる。手順1のキーが、このアプリのアップロードキーとして登録される。内部テストのリンクから端末にアプリを入れて確かめる。

どの手順でもEASは使わない。このアプリでは`eas`を実行しない。
