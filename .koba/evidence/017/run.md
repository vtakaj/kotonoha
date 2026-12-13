仕様017は最後まで完了しました。検証も検証役の判定も通っています。

- **検証**：`koba-verify 017` は終了コード0で通過しました（koba v0.10.2）。lint、型チェック、単体テスト159件、iOSのE2E 8本がすべて通っています。初回の検証はコミット前に走らせたので、コミット後にもう一度実行しました。`result.json` の `head` は `cf01c9d` と一致し、`uncommitted` は空です。
- **変更内容**：`src/Practice.test.tsx` に4行を足しただけで、削除した行はありません。
  - 「the pattern stays in view」：構成1〜4のそれぞれで、ヒント中に「言えた」と「言えなかった」が出ておらず、「答えを見る」が出ていることを確かめます。
  - 「a turned phrase still gets the group」：「ちょうど出かけるところです」が表示されていることを確かめます。
- **検証役の判定**：pass です。AC-1〜AC-4はすべて met で、あとで直す点（follow-ups）はありません。
- **証拠ページ**：`.koba/evidence/017/report.md` です（判定は `verdict.json`）。
- **人が確認すること**：ありません。仕様の `human_check` は空で、画面の変化もありません。
- **書いた記録**：0件なので、振り返りの案（Draft retro）もありません。
- **コミット**：`cf01c9d`（テスト）と `2ef88fe`（証拠）の2つです。ユーザーのCLAUDE.mdに従い、Co-Authored-Byはつけていません。

push、PR作成、`koba-merge` はしていません。`koba-run` から起動されていない場合は、このブランチで `koba-merge 017` を実行してください。
