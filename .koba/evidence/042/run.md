仕様042（アプリ名をHitokotomeにする）は、検証と照合の両方を通過しました。コードと証拠はコミット済みで、push、PR作成、`koba-merge`は行っていません。

- **検証**：`koba-verify 042`は終了コード0で成功しました（lint、型チェック、単体テスト320件。koba v0.11.0）。E2Eはゲート外のため実行していません。
- **照合者の判定**：pass。AC-1〜AC-6はすべて「met」で、仕様外の変更はありませんでした。
- **前提条件**：`src/Settings.tsx`はあったので、止めずに続行しました。
- **コミット**：
  - `17f3354`：コードの変更。`app.json`、`src/App.tsx`、`src/App.test.tsx`、`src/appConfig.test.ts`、`e2e/smoke.yaml`、`docs/release-ios.md`、`docs/release-ios.ja.md`の7ファイル。
  - `532d199`：証拠（`report.md`、`verdict.json`）。
  - どちらも、あなたのCLAUDE.mdに従って`Co-Authored-By`を付けていません。
- **人の承認**：必要です。`app.json`を変えているためです。
- **証拠ページ**：`.koba/evidence/042/report.md`

## 人が確認すること
- シミュレータで、ホーム画面のヘッダーが「Hitokotome」になっていること、iPhoneのホーム画面でアイコンの下の名前も「Hitokotome」になっていること。スクリーンショットは担当者がPRのコメントに添付します。
- 「Decisions for a human」の3点：
  - 変わるのは表示名だけで、bundle identifier、package、slugは`kotonoha`のまま
  - ヘッダーは大文字のHで始まる
  - App Store ConnectとPlay Consoleでの名前は、オーナーがリポジトリの外で変える
- ローカルの`ios/`には、`npx expo prebuild --clean`を実行するまで古い`kotonoha.xcworkspace`が残ります。
- 照合者からのフォローアップ（マージは止めません）：新しいテスト「no screen shows kotonoha」は、設定画面そのものではまだ確認していません。また完全一致で探しているため、長い文字列の中に「kotonoha」が入っていても見逃します。

## 補足
- 実装担当のエージェントは、指示に反してheredocと`sed -i`で`src/App.test.tsx`に書き込みました。差分を確認し、内容は正しくテストも通っています。記録の種類（停止、人による修正、すり抜け）のどれにも当たらないため、recordは作成していません。
- 作成したrecordは0件なので、振り返りの草案はありません。
- `koba-run`から起動されていない場合は、このブランチで`koba-merge 042`を実行してください。
