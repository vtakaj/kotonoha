仕様019は完了まで進みました。`koba-verify`は通り、検証役の判定は`pass`です。コードと証拠は2つのコミットに分けて作業ブランチに入れています。push、PR作成、`koba-merge`はしていません。`koba-run`から起動されていない場合は、このブランチで`koba-merge 019`を実行してください。

## 結果

- **検証**：通過（終了コード0、koba v0.10.2）。lint、型チェック、単体テスト193件、iOSのE2E 10本（新しい`listen`を含む）がすべて通りました。
  - git履歴を見る受け入れ基準（AC-12〜14）があるため、コミット後にもう一度`koba-verify`を流しました。未コミットのファイルはありません。
- **検証役の判定**：`pass`。AC-1〜AC-14はすべて「met」です。
- **証拠ページ**：`.koba/evidence/019/report.md`（判定は`.koba/evidence/019/verdict.json`、headは`38eebfe`）
- **コミット**：
  - `38eebfe`：spec 019の実装
  - `4c67762`：証拠
  - あなたのCLAUDE.mdに従い、`Co-Authored-By`は付けていません。
- **人の承認**：必要です。`package.json`と`package-lock.json`が変わったためです。

## 人が確認すること

- `019-listen.png`で、答えの下にある「聞く」ボタンとその見た目
- 実機かシミュレーターで、「聞く」を押すと音が出ること、声と速さが許容できること。E2Eでは音を確かめられません。
- 押したときだけ読み上げ、自動では読み上げない動きでよいか
- 新しい依存`expo-speech ~58.0.4`
  - 仕様のルール6は`npx expo install`での追加を求めていますが、サンドボックスが`api.expo.dev`への接続を拒否したため、この方法では入れられませんでした。
  - 代わりに、SDKが指定する版（`node_modules/expo/bundledNativeModules.json`の`~58.0.4`）を`npm install`で入れました。
  - 検証役は、`expo install`が選ぶはずの版と同じだと確かめ、却下理由ではなく指摘として扱いました。ただし`expo install`が失敗した根拠は、実装役が書いた記録だけです。

マージ後に直す点として、次の2件がissueになります（`follow_ups`）。

- AC-5のテストが、ボタンの位置を`answer-card`ではなく答えの最後の単語と比べている
- AC-3のテストが、`stop()`のrejectが処理されずに残る場合を直接は捕まえていない

## 記録

1件書きました：`.koba/log/2026-12-13-02.md`（`kind: note`、`category: environment`、`status: open`）。

## Draft retro

**記録 2026-12-13-02：サンドボックスの中で`npx expo install`がネットワークに届かない**

- **変更案**：判断のルールを1つ加えます（retroの優先順で2番目）。「`expo install`がネットワークに届かないときは、`node_modules/expo/bundledNativeModules.json`の版を`npm install <pkg>@<version>`で入れ、`kind: note`の記録を書く」と定めます。
  - もう一つの案は、Expoの依存を加える仕様に限って、サンドボックスで`api.expo.dev`と書き込めるnpmキャッシュを許可することです。ただしこれは利用者の設定なので、kobaの変更としては上のルールを推します。
- **変更するkobaのファイル**：
  - `plugins/koba/agents/implementer.md`（判断のルール）
  - `plugins/koba/templates/specs/_template.md`（依存を加える仕様のルールに、上の代わりの方法を明記する）
- **直ったと確かめる数字**：次にExpoの依存を加える仕様で、次の2つがどちらも0件になること
  - 検証役の「ルールに文字どおりには従っていない」という指摘
  - 同じ原因の記録
- **補足**：Expoに固有の話なので、`app-specific`としてkotonohaのCLAUDE.mdに書く方が合うかもしれません（未判断）。
