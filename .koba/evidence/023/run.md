spec 023は通りました。`koba-verify` はコミット後の再実行も含めて終了コード0で、verifierの判定は **pass** です。

- **検証**：lint、型チェック、ユニットテスト（14スイート、207件）が通りました。E2Eは決まりどおりゲートから外しています。
- **変更**：`assets/` の5枚の画像を差し替え、起動画面とAndroidアイコンの背景色を `app.json` に設定しました。`expo-splash-screen@~58.0.15` を追加し、テスト `src/appConfig.test.ts` を新しく書きました。
- **verifierの判定**：pass。AC-1〜AC-8はすべて met で、verifierが各基準のコマンドとテストを自分で再実行して確かめています。
- **エビデンスページ**：`.koba/evidence/023/report.md`（判定は `.koba/evidence/023/verdict.json`、`head` = `5d8585a`）
- **コミット**：`5d8585a`（実装）、`752665f`（エビデンス）。pushとPRはまだです。このあと `koba-run` が `koba-merge` を実行します（`koba-run` から起動されていない場合は、このブランチで `koba-merge 023` を実行してください）。
- **人が確認すること**
  1. iOSシミュレーターのホーム画面のアイコンが、藍色の地に緑の葉になっているか
  2. 起動時の画面が白ではなく、藍色の真ん中に葉が出ているか（1と2のスクリーンショットは、`koba-run` を起動したセッションがビルドしてPRに添付する決まりです。今回のエビデンスにはありません）
  3. 依存パッケージの追加：`expo-splash-screen` はネイティブコードを含みます。`app.json`、`package.json`、`package-lock.json` が変わるので、マージ前に人の承認が必要です。
- **フォローアップ（1件）**：AC-4のテストは、`expo-font` の項目のうち `fonts` 配列しか比べていません。項目全体を `toEqual` で比べれば、オプションが増えたことも検出できます。このあと `koba-merge` がissueとして起票します。
- **書いた記録**：1件。`.koba/log/2026-12-13-04.md`（`kind: note`）
- **判断したこと**：verifierの返答は日本語でした。リポジトリの内容は英語で書く決まりなので、`report.md` と `verdict.json` の `follow_ups` は英語に訳して書きました。

## Draft retro

**記録2026-12-13-04（note、environment）**：サンドボックスのプロキシが `api.expo.dev` と `reactnative.directory` への通信を拒否しました。そのため `npx expo install` が失敗し、specに書かれていた代わりの手段 `npm install --cache $TMPDIR/...` で入れました。同じ原因の記録として2026-12-13-02があります。

- **変更案**：koba:specのSKILL.mdにある「代わりの手段を許すとき」の段落に、依存を追加するspecの定型を加えます。中身は、`npx expo install` を試し、失敗したら `npm install <pkg>@<range> --cache $TMPDIR/npmcache` で入れて `kind: note` の記録を書く、というものです。あわせて、`expo install` が失敗したときの出力をエビデンスフォルダに残すよう求めます。今回のverifierも、失敗したことを示すのが記録の記述だけだと指摘しています。もう一つの案は、プロジェクトのサンドボックスで `api.expo.dev` を許可することです。ただし `.claude/settings.json` は変えられないファイルなので、オーナーが判断することになります。
- **触るkobaのファイル**：`plugins/koba/skills/spec/SKILL.md`（16行目の段落）
- **効果を確かめる数字**：依存を追加するspecで、インストールの手順が決まっていないために止まった件数（`kind: stopped`）が0のままか。expo install失敗の記録が、失敗時の出力をエビデンスに添えて書かれた割合が100%か。

記録は `status: open` のまま残しています。
