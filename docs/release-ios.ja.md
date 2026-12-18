# iOSアプリを TestFlight に出す手順

## ワークフローで出す

`app.json` の `ios.buildNumber` を上げる PR を `main` にマージすると、ワークフロー `.github/workflows/release.yml` が、下の手順と同じことを行います。macOS のランナーでアプリをビルドし、TestFlight にアップロードします。Actions のタブから手で起動することもでき、その場合は iOS と Android の両方を作ります。ワークフローは GitHub の environment `release` で動きます。この environment は `main` だけが使え、次のシークレットを持ちます（名前だけを書きます。値はリポジトリに書きません）。

- `ASC_API_KEY_P8`：App Store Connect の API キー（`.p8` ファイルの中身）
- `ASC_API_KEY_ID`：そのキーの ID
- `ASC_API_ISSUER_ID`：アカウントの Issuer ID
- `APPLE_TEAM_ID`：Apple Developer のチーム ID

このページの残りは代わりの手順です。ワークフローが使えないときに、同じことを手作業で行います。

## 手作業で出す（代わりの手順）

Xcode が入った Mac で、Apple Developer アカウントに Xcode でサインインした状態から、手作業で実行します。チーム ID はリポジトリのファイルには書かず、シェル変数に入れます。

```sh
export TEAM_ID=...   # Apple Developer のチーム ID
```

1. アップロードのたびに、先に `app.json` の `ios.buildNumber` を上げます（App Store Connect は、一度受け取ったビルド番号を受け付けません）。`version` を変えるのは、リリースのバージョンを上げるときだけです。

2. iOS プロジェクトを生成します。CocoaPods が文字コードで止まらないよう、ロケールを UTF-8 にしておきます。

   ```sh
   export LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8
   npx expo prebuild -p ios --clean
   ```

3. Release ビルドを、署名せずにアーカイブします。署名付きでアーカイブすると、開発用プロファイルを作れず（チームに登録済みの端末がないため）失敗します。署名は次の手順の書き出しで、配布用の証明書で行います。

   ```sh
   xcodebuild archive \
     -workspace ios/Hitokotome.xcworkspace \
     -scheme Hitokotome \
     -configuration Release \
     -destination generic/platform=iOS \
     -archivePath build/Hitokotome.xcarchive \
     CODE_SIGNING_ALLOWED=NO
   ```

4. 書き出しの設定にチーム ID を足した一時ファイルを作り、アーカイブを書き出して App Store Connect にアップロードします。署名なしのアーカイブにはチームの情報がないので、チーム ID がないと「No Team Found in Archive」で失敗します。一時ファイルはリポジトリの外（`$TMPDIR`）に置きます。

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

   最後に `Uploaded Hitokotome` と `** EXPORT SUCCEEDED **` が出れば、アップロードは終わっています。`build/Hitokotome.xcarchive` が前回のまま残っているときは、先に消すか、別の名前でアーカイブします。

5. App Store Connect の処理が終わると、ビルドが TestFlight に現れます。`ios.config.usesNonExemptEncryption` が `false` なので、輸出コンプライアンスの質問は出ません。
