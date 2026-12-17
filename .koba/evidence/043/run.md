仕様043（テストの追補 その1）は、検証も相互チェックも1回で通りました。修正の手戻りはありません。

- **検証**：`koba-verify 043` は合格です（終了コード0、koba v0.11.0）。lint、型チェック、単体テスト（24スイート・305件）がすべて緑です。iOSのE2Eはゲートの対象外なので実行していません。
- **検証役の判定**：pass。AC-1〜AC-14はすべて「満たす」でした。仕様にない変更はなく、検証を弱める変更もありません。
- **コミット**：`a9d8134`（実装）と`109524e`（エビデンスと判定）の2つです。ユーザーのCLAUDE.mdに従い、`Co-Authored-By`は付けていません。
- **エビデンスページ**：`.koba/evidence/043/report.md`（判定は`.koba/evidence/043/verdict.json`）
- **人が確認すること**：
  - `CLAUDE.md`の22〜23行目に足した、仕様の書き方の規則2つの文言（spec の`human_check`、AC-12）
  - `e2e/practice.yaml`と`e2e/look.yaml`の変更は、どのゲートでも実行されません。今も通るかは、手で`npm run e2e:ios`を流さないとわかりません。
  - `src/storage/**`の3ファイルが、リスク規則で人の承認が必要になっています。3つともテストのコードで、`testDatabase.ts`はテスト用の補助です。
- **フォローアップ**（1件。`koba-merge`がissueにします）：`src/storage/database.test.ts`の「an existing database keeps its phrases and gets the chunk set」で、3〜42行目を`every(...)`と`toBe(true)`で確かめています。これでは、失敗しても何行目が違うのかがわかりません。
- **書いた記録**：0件（そのため振り返りの下書きはありません）

push、PR作成、マージゲートは`koba-run`が行います。`koba-run`から起動していない場合は、このブランチで`koba-merge 043`を実行してください。
