仕様091の実装・検証・証拠作成が終わり、2つのコミットにしました。push、PR作成、`koba-merge`は行っていません。

**検証結果**
- `koba-verify 091`は合格しました（終了コード0）。lint、型チェック、ユニットテスト578件がすべて通っています。E2Eはゲート対象外のため実行していません。
- 1回目の実装で合格したため、修正は0回です。

**検証者の判定：pass**
- 受け入れ基準AC-1〜AC-10はすべて満たされています。
- 仕様にない変更や、検証を弱める変更はありません。
- 後で直す点が1件あります（マージは止めません）。`src/App.test.tsx`の新しいdescribe「the footer on the phrase sets」が、仕様では「the footer and the calendar」の末尾に置くことになっていますが、実際にはその後ろにテスト「the Android back on the calendar…」が1件残っています。

**コミット**
- `4f74db5` spec 091: the phrase sets show the footer, with フレーズ集 as the tab shown（`src/App.tsx`、`src/PhraseSets.tsx`、`src/App.test.tsx`）
- `af44f41` spec 091: evidence and verdict

あなたのCLAUDE.mdに従い、コミットメッセージに`Co-Authored-By`の行は付けていません。

**証拠ページ**：`.koba/evidence/091/report.md`（判定は`.koba/evidence/091/verdict.json`）

**人が確認すること**（375 x 812のiPhoneで）
- フッターが、ホームやカレンダーと同じくフレーズ集の画面の下端、ホームインジケーターの上にある
- フッターのフレーズ集に黄色いピルが付いている
- タイトル「フレーズ集」が中央にあり、戻る矢印がない
- ホーム、カレンダー、フレーズ集の間の移動が、同じ階層の場所を行き来する感覚になっている
- フレーズ集をすべて入れ、自分のフレーズ集もある状態で、必要なものがフッターの下に隠れない（今と同じく、リストはスクロールしない）

**書いた記録**：0件（そのため振り返りの下書きはありません）

`koba-run`から起動された場合は、push、PR作成、マージゲートは`koba-run`が行います。手動で起動した場合は、このブランチ（`koba/091-sets-footer`）で`koba-merge 091`を実行してください。
