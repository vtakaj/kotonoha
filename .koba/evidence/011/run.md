仕様011を実装し、`koba-verify 011` は合格（終了コード0）、検証役の判定も pass です。push、PR作成、マージは行っていません。

- **検証**：lint、型チェック、単体テスト71件、iOS E2E 4本がすべて通りました。実装をコミットしてから検証をやり直したので、コミット後の状態で合格しています。
- **検証役の判定**：AC-1〜AC-12はすべて満たしていました。弱いテストの指摘や、仕様にない変更もありませんでした。
- **変更内容**：淡い葉では葉脈を描かないようにしました（`src/Leaf.tsx`）。テストは仕様の指示どおり3つのファイルで強化し、`e2e/register.yaml` のスクリーンショット名を `009-home` から `011-home` に変えました。AC-12の確認で、`src/App.tsx`、`src/Practice.tsx`、`src/practiceSelection.ts`、`src/leafState.ts`、`src/storage/`、`package.json`、`package-lock.json` に差分がないことを確かめました。
- **コミット**：実装（`fd95c41`）と、証拠ページおよび判定（`b6784e0`）の2つです。作業項目の指示に合わせて、Koba と Spec の行をつけ、Co-Authored-By はつけていません（グローバル CLAUDE.md の指示に従いました）。
- **証拠ページ**：`~/projects/kotonoha.koba/011/.koba/evidence/011/report.md`

**人が確かめること**
- `~/projects/kotonoha.koba/011/.koba/evidence/011/011-home.png` で、淡い葉の枠線が両端の角まで途切れず、白い点がないか。検証役は「途切れていない」と見ていますが、仕様はこの判断を人に任せています。

**記録**：0件です。そのため、振り返りの草案はありません。

`koba-run` 以外から起動された場合は、このブランチで `koba-merge 011` を実行してください。
