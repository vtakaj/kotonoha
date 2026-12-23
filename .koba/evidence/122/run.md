仕様122の実装、検証、証拠作成まで終わりました。証拠をコミットしたブランチは `koba/122-hidden-answer-a11y` です。

## 結果
- **検証**：`koba-verify 122` が通りました（終了コード0、koba v0.11.0）。lint、型チェック、単体テスト759件がすべて緑です。E2Eは決めたとおりゲートの外です。
- **verifierの判定**：pass です。AC-1〜AC-5をすべて満たし、フォローアップはありません。
  - 変更はパッチ `work-items/122-hidden-answer-a11y.patch` と完全に同じです。patch-id `2f30e3ca…` が一致しています。
  - 新しいテスト「a screen reader cannot read the answer while it is hidden (#507)」は通ります。修正を外すと失敗することも確かめました（`Expected: false / Received: true`）。
- **コミット**：Claudeの署名は、ユーザーのCLAUDE.mdに従って付けていません。
  - `b19c1e0` spec 122: a screen reader cannot read the hidden answer in practice
  - `1c5f773` spec 122: evidence
- **証拠ページ**：`.koba/evidence/122/report.md`（判定は `.koba/evidence/122/verdict.json`）

## 人が確認すること
- 仕様の `human_check`：iOSシミュレーターで練習画面のアクセシビリティツリーを確かめてください。答えが隠れている間は答えがなく、語が出たらその語があることを確認し、ツリーをPRのコメントに添付します。単体テストが確かめているのは `accessible` の値だけで、VoiceOverが実際に何を読むかまでは確かめていません。
- AndroidのTalkBackは確かめていません。仕様にもそう書かれています。
- AC-3の手順にずれがありました。実装担当がAC-3を確かめたのはコミットの前で、仕様の手順どおり `git checkout src/Practice.tsx` を実行するとパッチごと消えてしまいます。そのため、外した1行は手で戻しています。コミット後のAC-1で、差分がパッチと完全に同じことは確かめてあります。

## 記録
書いた記録は0件なので、retroの下書きもありません。

push、PRの作成、`koba-merge` はしていません。`koba-run` から起動されていない場合は、このブランチで `koba-merge 122` を実行してください。
