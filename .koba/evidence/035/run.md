spec 035（型の練習）を最後まで通しました。機械の検証も verifier の照合も合格です。push、PR作成、merge はしていません。

- **検証**：`koba-verify 035` は終了コード0で合格しました（lint、型チェック、ユニットテスト269件がすべて通過）。E2Eはゲート対象外なので実行していません。
- **verifier の判定**：pass。AC-1〜AC-15がすべて met です。
- **人の承認**：必要です。`src/storage/index.ts` が `src/storage/**` のルールに当たるためです。変更はゲートウェイに `chunkPhrases: () => chunkPhrases(db)` を1行足しただけで、spec の範囲内です。
- **エビデンスページ**：`.koba/evidence/035/report.md`（判定は `verdict.json`。head は `7dd998f`）

**コミット**
- `7dd998f spec 035: pattern practice — …`：implementer が別の形式のメッセージでコミットしていたため、未push のうちに koba の形式（`Koba: v0.11.0` と `Spec:` の行）へ書き直しました。CLAUDE.md の指示どおり、Claude の署名は付けていません。書き直したあとの HEAD で `koba-verify` を再実行し、合格を確認しています。
- `4cb3b40 Evidence: spec 035`

**人が確認すること**
- シミュレータで次の画面を見る（スクリーンショットは PR のコメントに添付）。
  - 型の練習ボタンがあるホーム画面
  - 型のカード
  - 型のフレーズが答えを待っているところと、答えが出て型の語が色付きになったところ
- 型のカードを3秒出す長さが合っているか。
- 新しいUIの文言「型の練習」「この型を1回、声に出そう」。
- `e2e/chunk.yaml` は spec どおり削除しました。残りの Maestro フローは実行していないので、壊れていても今は分かりません。

**follow-up**（マージは止めません。`koba-merge` が issue にします）
- AC-1：型のエントリが逆順で来る場合のテストを足し、「エントリの順にフレーズを並べる」ことを固定する。
- `src/App.test.tsx` の `bothSetsDatabase()` は `createTestDatabase` の写しです。`jest.spyOn` などで本体を使うように変える。

**記録**：0件（止まった、人が直した、検証をすり抜けた、のどれもありませんでした）。そのため振り返り案（Draft retro）はありません。

次は `koba-run` が push、PR作成、`koba-merge` を行います。`koba-run` を通さずにこの手順を動かした場合は、このブランチで `koba-merge 035` を実行してください。
