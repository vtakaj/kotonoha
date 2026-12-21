仕様102を実装し、機械検証と検証者の照合はどちらも合格しました。push、PR作成、`koba-merge` はしていません。`koba-run` から起動されていない場合は、このブランチで `koba-merge 102` を実行してください。

- **機械検証（`koba-verify 102`）**：合格（exit code 0、koba v0.11.0）。lint、型チェック、単体テストが通り、テストは658件すべて合格。件数はmerge-baseと同じです。E2Eはゲート対象外のため実行していません。
- **検証者の判定**：pass。AC-1〜AC-8はすべて「met」でした。ブランチの差分は `work-items/102-system-font.patch` と完全に一致し、パッチを逆適用すると `origin/main` と同じツリーに戻ります。
- **証拠ページ**：`.koba/evidence/102/report.md`（判定は `.koba/evidence/102/verdict.json`）
- **コミット**：
  - `ca230d0`：実装
  - `ed11fa4`：証拠と判定

  ユーザーのCLAUDE.mdの指示に従い、`Co-Authored-By` は付けていません。

**人が確認すること**
- `app.json` と `package.json` が変わったので、アプリのビルドし直しが必要です。そのうえで実機のiPhoneとAndroidで、ホーム、練習、フレーズ集がシステムフォントで表示されることを見てください。Androidはまだ一度も見ていません。試作品はiOSシミュレーターでしか確認していません。
- `app.json`、`package.json`、`package-lock.json` が変わったため、`result.json` で人の承認が必要とされています。

**後で直す点（マージは止めない。verdict.jsonの `follow_ups` に記載）**
1. AC-5の書き換えテストで失敗を捕まえたのは `expectText` で、`expectEveryTextThemed` に追加した `fontFamily` のチェックが単独で働くことは示せていません。
2. `appConfig.test.ts` のフォント同梱テストが拒否するのは `@expo-google-fonts/*` だけです。他のフォントパッケージや、`app.json` に書かれた `.ttf`／`.otf` のパスは見ていません。

**記録の件数**：0件（このため、振り返りの下書きはありません）
