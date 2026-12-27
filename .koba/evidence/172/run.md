仕様172の実装、検証、証拠作成が終わりました。

- **検証結果**：`koba-verify 172` は通りました（終了コード0）。テストは971件すべて通り、baselineの970件から1件増えています。
- **verifierの判定**：pass。AC-1〜AC-5はすべて met で、後続の課題（follow_ups）はありません。
  - AC-1：変更内容はpatchと同じです。patch-idは`f7378c64…`で一致しました。
  - AC-4：アプリを壊す4通りの手順は、どれも仕様どおりの結果になりました。新しいテストでは1 failed / 3 passed、元のテストでは3 passedです。
- **証拠ページ**：`.koba/evidence/172/report.md`（判定は`verdict.json`、headは`bd600b1`）
- **コミット**：`bd600b1`（`src/LeafBuddy.test.tsx`、patchを適用しただけ）、`1e7770c`（証拠）。仕様のとおり、変更したのはテストファイルだけです。
- **人が確認すること**：ありません。仕様の`human_check`は空です。
  - サンドボックス内では`git fetch origin`が使えませんでした。そのため、AC-1とAC-3はローカルにある`origin/main`（`47ecb02`）と比べて確かめています。
- **記録の件数**：0件です。そのため振り返り案（Draft retro）もありません。

push、PRの作成、`koba-merge`は、このあと`koba-run`が実行します。`koba-run`から起動していない場合は、このブランチで`koba-merge 172`を実行してください。
