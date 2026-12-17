# iOSアプリを TestFlight に出す手順

Xcode が入った Mac で、Apple Developer アカウントに Xcode でサインインした状態から、手作業で実行します。チーム ID はどのファイルにも書かず、シェル変数に入れます。

```sh
export TEAM_ID=...   # Apple Developer のチーム ID
```

1. アップロードのたびに、先に `app.json` の `ios.buildNumber` を上げます（App Store Connect は、一度受け取ったビルド番号を受け付けません）。`version` を変えるのは、リリースのバージョンを上げるときだけです。

2. iOS プロジェクトを生成します。

   ```sh
   npx expo prebuild -p ios --clean
   ```

3. Release ビルドをアーカイブします。

   ```sh
   xcodebuild archive \
     -workspace ios/Hitokotome.xcworkspace \
     -scheme Hitokotome \
     -configuration Release \
     -archivePath build/Hitokotome.xcarchive \
     -allowProvisioningUpdates \
     DEVELOPMENT_TEAM="$TEAM_ID"
   ```

4. アーカイブを書き出して、App Store Connect にアップロードします。

   ```sh
   xcodebuild -exportArchive \
     -archivePath build/Hitokotome.xcarchive \
     -exportOptionsPlist release/ios-export-options.plist \
     -exportPath build/export \
     -allowProvisioningUpdates
   ```

5. App Store Connect の処理が終わると、ビルドが TestFlight に現れます。`ios.config.usesNonExemptEncryption` が `false` なので、輸出コンプライアンスの質問は出ません。
