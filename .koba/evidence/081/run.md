Spec 081をもう一度最後まで流し、検証は通り、検証者の判定もpassでした。

- **ブランチの状態**：コードとテストは前回の実行ですでにブランチに入っていました。`src/PhraseSets.tsx`の`KeyboardAvoidingView`は全プラットフォームで`behavior="padding"`になり、`testID="set-avoid"`が付いています。`src/App.test.tsx`の末尾には新しいdescribeがあります。今回はコードを変えておらず、コードのコミットもありません。
- **検証の結果**：`koba-verify 081`は終了コード0で通りました。lint、型検査、単体テスト（497件すべて成功）です。E2Eはプロジェクトの決めにしたがってゲート外で、スキップされています。
- **検証者の判定**：pass。AC-1からAC-5まで、すべて「met」でした。
- **証拠ページ**：`.koba/evidence/081/report.md`。判定は`.koba/evidence/081/verdict.json`で、`head`は`bf14375`です。証拠はコミット`153dd7d`に入れました。
- **後で直す点（1件）**：iOSのテスト「on iOS the sheet is lifted as before」は、`set-sheet`と`set-name-input`が`set-avoid`の中にあることを確かめていません。Androidのテストはこれを確かめています。この指摘は`follow_ups`に入れたので、`koba-merge`がissueにします。
- **人が確かめること**：マージ後のビルドをAndroid実機に入れて、「フレーズ集をつくる」と自分のフレーズ集の鉛筆を開いてください。名前の欄とタグの欄がキーボードの上に出ていて、入力できることを確かめてください。単体テストはキーボードのイベントを模しているだけなので、実機での見え方は確かめていません。
- **記録**：0件。振り返りの下書きもありません。

push、PRの作成、`koba-merge`はしていません。`koba-run`から起動されたなら、このあと`koba-run`が行います。そうでなければ、このブランチで`koba-merge 081`を実行してください。
