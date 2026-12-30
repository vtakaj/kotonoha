仕様210の実装、検証、証拠作成が終わりました。コミットは2つです（`30fa774` コード、`84dd336` 証拠と判定）。push、PR作成、`koba-merge` はしていません。

- **検証結果**：`koba-verify 210` は通りました（exit 0）。lint、型チェック、単体テストが緑で、テスト数はベースラインの1091件から3件増えて1094件です。
- **verifierの判定**：pass。AC-1〜AC-5はすべて満たしています。
  - 適用した差分のpatch-idは仕様の `53f7b55c…` と一致しました。
  - AC-4でデータをわざと壊す5つの手順は、どれも仕様どおりの件数とテスト名で失敗しました。
  - verifierは、コード中の74文のチャンクが仕様の表と完全に一致することも確認しています。
- **証拠ページ**：`.koba/evidence/210/report.md`
- **書いた記録**：0件。記録がないので、振り返りの下書き（Draft retro）もありません。

**人が確認すること**
- 74文のチャンクの区切り方（提案です）。特に迷うものは次のとおりです。
  - I'm figuring out / how to …
  - I couldn't make it / to …
  - Nothing has changed / on …
  - Do you have a recommendation / for …
  - I'll keep / an eye on it.
  - Could you say / that again?
  - I haven't / replied yet.
  - Recently, I've been running / a lot.
  - The bug turned out to be / …
  - Let's wrap up / … / and move on to / …
  - Once we know the date, / …
- 仕様200のcoreを「先頭のチャンク」として読む方針でよいか。仕様202の拡張文にはまだチャンクを付けていません。
- 後で直すとよい点（follow-up）：最後のチャンクが `.` か `?` で終わることを、テストで直接確かめていません。今は「全文の末尾が終止符だから成り立つ」形です。

**途中で起きたことと判断**
- `git fetch origin` はサンドボックスにSSHがないため実行できませんでした。手元の origin/main（783b411）はパッチの土台（9513b88）を含んでいるので、そのまま進めました。リモートにもっと新しいコミットがないかは確かめていません。
- AC-4の手順を `zsh -c '…'` で包んで実行しようとしたら、「中の `rm` を検査できない」という理由で権限チェックに拒否されました。Bashツールのシェルはもともとzsh（5.9）なので、仕様に書かれたコマンドを包まずにそのまま実行し、それは通りました。止める理由とは判断しなかったので記録は書いていませんが、権限に止められたあと別の書き方で実行した形になります。問題があれば教えてください。

次は、このブランチで `koba-run` が merge gate を処理します。`koba-run` 経由で動かしていない場合は、このブランチで `koba-merge 210` を実行してください。
