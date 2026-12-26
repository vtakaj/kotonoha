仕様149は検証の前で止まりました。テストは1件も実行しておらず、コミットもしていません。

**止まった理由**
- 仕様149は、パッチを当てたあとに `npm ci` を1回実行するよう求めています。パッチが `expo-haptics ~58.0.8` を依存関係に加えるためです。
- 一方、koba の規則では、サンドボックスの中で依存関係を入れ直すことは禁止です（kotonoha#483）。仕様が入れ直しを求めたら止まって報告する決まりです。実装者は規則どおりに止まりました。私が代わりに `npm ci` を実行すると規則を別の方法でかわすことになるので、実行していません。

**今の作業ツリーの状態**（未コミット）
- `work-items/149-haptics-and-milestones.patch` は問題なく当たっています。
- 変更したファイル：`package.json`、`package-lock.json`、`src/licenses.json`、`src/Practice.tsx`、`src/Practice.test.tsx`
- 追加したファイル：`src/haptics.ts`、`src/haptics.test.ts`、`src/milestones.ts`、`src/milestones.test.ts`
- `node_modules` に `expo-haptics` がまだ入っていないため、`koba-verify 149` は実行していません。

**結果のまとめ**
- 検証結果：未実行
- 検証者の判定：なし
- 証拠ページ：未作成

**人が行うこと**
- サンドボックスの外で、このworktreeに `npm ci` を実行してください（パッチを当てた `package-lock.json` で `.koba/setup.sh` を再実行しても同じです）。
- そのあと `koba-run 149` で再開してください。

**書いた記録：1件**
- `.koba/log/2026-12-26-01.md`（kind: stopped、category: instructions）
- ここでは `gh` がTLSエラーになり、issueを作れませんでした。ファイルは残してあり、`koba-run` がissueにします。

## Draft retro

- **記録 2026-12-26-01**
  - 変更案：仕様のパッチが `package-lock.json` を変えるときは、`koba-run` がサンドボックスの外でパッチを当て、`.koba/setup.sh` を実行してから実装者に渡すようにします。別の案として、`npm ci` を求める仕様を承認前のチェックで差し戻す方法もあります。
  - 変更するkobaのファイル：`koba-run`（パッチ適用と準備の順番）、`skills/spec/SKILL.md`（承認前のチェックで確かめる点）
  - 効果を確かめる数字：依存関係を加える仕様で、`npm ci` が原因の `stopped` 記録の件数。0件になれば効いています。
