仕様116を中断しました。パッチは当たっていますが、検証が通っていません。原因は環境です。サンドボックスが`.idea`フォルダの削除を禁じているため、`node_modules`が壊れたまま直せません。手順では「権限に止められたら別の方法で回避しない」ことになっているので、記録を書いて止めました。

**経緯**
- 実装役のエージェントが`work-items/116-plist-override.patch`を`git apply`で当てました。変わったのは`package.json`と`package-lock.json`の2ファイルだけで、コミットはしていません。
- AC-2を確かめるために実装役が`npm ci`を実行し、`EPERM: unlink node_modules/iconv-lite/.idea/iconv-lite.iml`で途中で失敗しました。その前に`node_modules`の大半が削除され、壊れた状態で残っています。

**検証結果**
- `koba-verify 116`は失敗しました（`oxlint: command not found`、exit 127、koba v0.11.0）。
- `.koba/evidence/116/ac2.txt`には、壊れた状態で取った結果が入っています。
- 検証役との突き合わせ、エビデンスページ、判定はどれもまだありません。検証が通っていないため、手順に従って作っていません。
- コミットはしていません。

**人に確認・対応してほしいこと**
1. サンドボックスの外で、このワークツリーの`node_modules`を削除し、`npm ci`を実行してください。失敗したら`~/.npm`の所有者を確認してください。root所有のファイルがあると実装役は報告しましたが、深さ3まで探した範囲では見つかっておらず、未確認です。
2. そのあと`koba-run 116`をやり直してください。パッチが当たったままの作業ツリーをそのまま使えます。
3. 通ったら、`koba-verify`の表示どおり、`package.json`と`package-lock.json`の変更に人の承認が必要です。

**記録**：1件（`.koba/log/2026-12-22-01.md`、kind: stopped、category: environment）。手順どおりコミットしておらず、`koba-run`が中断の報告と一緒にissueにします。ここからは`gh`のTLS証明書の確認が失敗したため、同じ日付のissueがあるかは確かめられていません。番号は01にしました。

## Draft retro

- **元の記録**：2026-12-22-01
- **提案する変更**：
  - 第1案（hookで止める）：koba-runのフックで、サンドボックス内の`npm ci`／`npm install`を拒否します。拒否するときは「依存関係はkoba-runがサンドボックスの外で入れる」と知らせます。
  - あわせて：`koba-run`がエージェントを起動する前に、サンドボックスの外で`npm ci`を実行します。少なくとも、仕様のScopeにlockfileが含まれるときは実行します。
- **触るkobaのファイル**：
  - koba-runのスクリプト
  - プラグインのhooks（Bashの事前チェック）
  - `agents/implementer.md`（「依存関係を入れ直さない」の一文）
- **確認する数値**：次にlockfileを変える仕様で、category: environmentの`stopped`記録が0件であること。そのときの`koba-verify`で、lint段階のexit 127が0件であること。
