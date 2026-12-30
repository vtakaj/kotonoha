spec 202の実装・検証・エビデンス作成が終わりました。

- **検証結果：** `koba-verify 202`は成功（exit code 0）。lint、型チェック、単体テストが通り、テストは1,080件です（ベースラインの1,075件から5件増）。実装は`work-items/202-extensions.patch`をそのまま適用したもので、patch-idはspecの値と一致しました。データを壊すAC-4の8手順も、specに書かれた件数・テスト名どおりに失敗しました。
- **verifierの判定：** pass（AC-1〜AC-5はすべてmet）
- **エビデンスページ：** `.koba/evidence/202/report.md`（判定は`verdict.json`）
- **コミット：** `ffdd8fe`（実装）と`3472c77`（エビデンス）。ユーザーのCLAUDE.mdに従い、`Co-Authored-By`などの署名は付けていません。push、PR作成、`koba-merge`はしていません。`koba-run`から呼ばれていない場合は、このブランチで`koba-merge 202`を実行してください。

**人が確認すること**
- 37件の拡張文とその和訳（specの`human_check`）。特に「Decisions for a human」に挙がっている文です。
- verifierの指摘：specは`I'll be out ~`を「新しいcore」4件の1つに数えています。ところが`I'll be out`は、spec 200でこのパターンの両方のフレーズに付いたcoreと同じで、新しいのはchunk（`tomorrow morning`）だけです。テストは完成文としか比べないため、この重なりを見逃します。このままでよいか、別のcoreにするかを決めてください。

**フォローアップ（`koba-merge`がissueにする）**
- 「new core」のテストで、coreがspec 200のcoreとも違うことを確かめる。

**記録：** 0件。止まった箇所、人が直した箇所、検証をすり抜けた箇所はありません。そのため振り返りの下書きもありません。
