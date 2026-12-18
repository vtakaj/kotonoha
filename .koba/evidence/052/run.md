仕様052の実装、検証、証拠作成が終わりました。koba-verifyは通過（exit 0、412テストすべて緑）し、verifierの判定は`pass`です。

**コミット**
- `40b3062` spec 052: the answer shows the first words first
- `eae04c3` spec 052: evidence and verdict

利用者のCLAUDE.mdに従い、`Co-Authored-By`は付けていません。push、PR作成、`koba-merge`は行っていません（`koba-run`が引き継ぎます）。

**検証**
- 検証は通過しました。lint、型チェック、ユニットテスト（27スイート、412件）がすべて緑です。E2Eはゲート外のため実行していません。
- verifierの判定は`pass`で、AC-1〜AC-11はすべて「met」です。
- 証拠ページ：`.koba/evidence/052/report.md`（判定は`.koba/evidence/052/verdict.json`）

**人が確認すること**
- 仕様の「Decisions for a human」の3点：
  - 1000msの間はこれでよいか
  - ルールB（最初のカンマまで、最大3語）でよいか
  - 最初の数語を最初からshown（濃い色）で出すべきか
- マージ後のビルドで、1000msの間を実際に体感する（`human_check`）。
- Maestroのフローを一度手で流す。変更の影響はないはずですが、未確認です。
- **AC-4の語の誤り**：AC-4には「`the`がfresh」とありますが、`"I'm about to leave the office."`の4語目は`leave`です。変更3（k+1語目がfresh）とAC-4自身の「240×3ms」はどちらも`leave`と合うので、実装もテストも`leave`にしています。仕様の書き誤りかどうかをPRで確かめてください。

**フォローアップ**（verifierの指摘。マージは止めません）
- AC-8の名前付きテストは「もう一度流す」のケースを含まず、別のテスト「もう一度 starts the showing again」で確かめています。
- 仕様の「Existing tests this spec changes」から、変更した11件のテストが漏れていました（issue #174のルール違反）。変更はタイミングだけで、テストは弱まっていません。

**記録**：1件（`.koba/log/2026-12-19-01.md`、kind: `escaped`、category: `verification`）。この環境では`gh`がTLSエラー（x509: OSStatus -26276）で失敗したため、作業日の記録の番号は`.koba/log/`の中だけで決めました。issueとしての登録は`koba-run`の終了時に行われます。

## Draft retro

- **元の記録**：2026-12-19-01（AC-4の語の誤りを、verifierが指摘せずに「met」とした）
- **変更案**（直し方の優先順位の2番目、「検証の手順か判定ルールを足す」に当たります）：
  - `plugins/koba/agents/verifier.md`に判定ルールを1つ足します。基準に書かれた具体的な値（語、個数、時刻）を、例の入力と仕様の変更内容に照らして確かめます。食い違えば、テストが変更内容に合っていても、指摘として報告します。
  - `plugins/koba/skills/spec/SKILL.md`の承認前チェックにも同じ確認を加えます。
- **確認に使う数字**：
  - 次の作業項目以降で、仕様の具体的な値の誤りが実装後に見つかる`escaped`記録の件数が0になること。
  - あわせて、そうした誤りが承認前チェックかverifierの指摘で捕まった件数。

これは下書きです。koba本体と記録ファイルは変更していません。
