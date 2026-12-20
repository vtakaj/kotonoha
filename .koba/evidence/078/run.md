spec 078の実装と検証が終わり、合否は「合格」です。

- **検証**：`koba-verify 078`は終了コード0（koba v0.11.0）。lint、型チェック、単体テスト469件がすべて通りました。E2Eはゲートの対象外なので実行していません。
- **verifierの判定**：pass。AC-1〜AC-7（AC-3bを含む）はすべて「met」です。人による承認は不要（`risk.human_review: false`）でした。
- **変更**：`src/Practice.tsx`で答えのカードを`Pressable`にし、`accessible={false}`を付けました。答えがまだ全部出ていないときにタップすると、残りが一度に表示されます。テストは`src/Practice.test.tsx`の末尾に、describe「a tap on the card」として5件追加しました。仕様の範囲外の変更や、既存テストの変更はありません。
- **コミット**：`c8da674`（実装）と`1428f3d`（証拠と判定）の2件です。CLAUDE.mdの指示に従い、Co-Authored-Byの行は付けていません。
- **証拠ページ**：`.koba/evidence/078/report.md`、判定は`.koba/evidence/078/verdict.json`にあります。

**人が確認すること**
- specの`human_check`：マージ後のビルドを片手で持ち、10フレーズを頭の中で言って練習します。カードをタップしてから「言えた」か「言えなかった」を押す流れのテンポが良いか確かめてください。
- 後で直す点（follow-up）：「on the whole answer it changes nothing…」のテストは、`if (!answered)`のガードがなくても通ってしまいます。ガードがないと失敗する確認を足すとよいです。この点はマージを止めるものではありません。

**記録**：0件です。ただし、implementerが私の指示に反して、テストの追記にシェルのheredoc（`cat >> … <<'EOF'`）を使っていました。今回は拒否されずに通っており、記録の種類（止まった、人が直した、検証をすり抜けた）のどれにも当たらないので、ここでの報告だけにしています。koba側でimplementerに守らせたい規則であれば、振り返りの材料になります。

push、PRの作成、マージゲートはしていません。`koba-run`から起動されていない場合は、このブランチで`koba-merge 078`を実行してください。
