spec 026を最後まで通しました。機械検証は通り、検証者の判定は**pass**です。修正のやり直しは0回でした。

- **機械検証**：`koba-verify 026` が終了コード0で通りました（lint、型チェック、単体テスト218件。E2Eは対象外の運用どおりスキップ）。
- **検証者の判定**：pass。AC-1〜AC-7はすべて「met」です。`plutil -lint`、`expo config --type introspect`、AC-4のgit diff 5本、`app.json` の比較（AC-7）は、検証者が自分で実行して確認しました。
- **証拠ページ**：`.koba/evidence/026/report.md`（判定は `.koba/evidence/026/verdict.json`、headは `f356600`）
- **コミット**：`f356600`（実装）、`7a90abd`（証拠）。ユーザーのCLAUDE.mdに従い、Co-Authored-Byは付けていません。
- **変更したファイル**：`app.json`、`src/appConfig.test.ts`（テストを3件追加）、`release/ios-export-options.plist`、`docs/release-ios.md`、`docs/release-ios.ja.md`

**人が確認すること**
- オーナーがTestFlightからiPhoneにビルドを入れて開き、そのことをPRのコメントに書く（specの `human_check`）。
- バージョン0.9.0とビルド番号1は、一度アップロードすると再利用も引き下げもできません。最初のアップロードの前に確認してください。
- `app.json` を変更したため、`result.json` で人の承認が必要と判定されています。
- `docs/release-ios.md` のアーカイブとアップロードの手順はまだ誰も実行していません。動くかどうかは、オーナーのアカウントで実行して初めてわかります。
- 検証者からの軽い指摘：AC-2のテストはplistを正規表現で読んでいます。macOSでは `plutil -lint` で補えますが、LinuxのCIはこれを実行しません。follow-upにはしていません。

**記録**：0件（振り返りの案もありません）

このセッションは `koba-run` から起動されていないため、push、PR作成、マージゲートはまだです。このブランチ（`koba/026-testflight-settings`）で `koba-merge 026` を実行してください。
