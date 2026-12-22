仕様104の実装、検証、証拠作成まで終わりました。人の確認が必要な点は、下の「人が確認すること」にまとめています。

- **検証**：`koba-verify 104` はexit code 0で通りました（koba v0.11.0）。lint、型チェック、単体テスト655件がすべて緑です。E2Eは対象外のため実行していません。
- **検証者の判定**：pass。AC-1〜AC-8はすべて満たしています。テスト数は基準の668件から13件減って655件で、仕様どおりです。
- **証拠ページ**：`.koba/evidence/104/report.md`（判定は `.koba/evidence/104/verdict.json`、headは `c303b8b`）
- **コミット**：`koba/104-no-leaf-states` に次の2つを積みました。push、PR作成、`koba-merge` はしていません。
  - `c303b8b spec 104: no leaf states, no leaf colours and no 復習する`
  - `eff8e7a Evidence: spec 104`

**人が確認すること**
- 仕様の `human_check`：スマートフォンでホーム、カレンダー、フレーズ集、練習の終了画面を見てください。言えた／もうちょい／まだ、フレーズごとの葉の色、復習する、？のシートが、どれも出ないことを確かめてください。
- 変更したMaestroのフロー4本（`e2e/attempts.yaml`、`look.yaml`、`practice.yaml`、`register.yaml`）は実行していません。`look.yaml` の `assertVisible: id: said-count` は、回数が表示されるフレーズが1つ以上ないと通りません。この点は未確認です。
- 後で直す点（follow-up）：`src/Leaf.test.tsx` の "one shape, two colours" に、もう無い薄い葉の面を指すコメントが残っています。テスト自体は正しいです。

**自分の判断で進めたこと**
- 実装エージェントがコミットを2つ作っていました。メッセージの形が指定と違い、あなたのCLAUDE.mdが禁じている `Co-Authored-By` も付いていました。どちらもpush前のローカルのコミットなので、`git reset --soft main` で取り消して正しい形で作り直しました。中身は変えていません。そのあと検証を再実行し、passを確認しています。

**記録**：0件。そのため、振り返りの下書きもありません。

`koba-run` から起動されていないので、このブランチで `koba-merge 104` を実行してください。
