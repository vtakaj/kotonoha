仕様193の実装が終わり、検証とverifierのクロスチェックはどちらも通りました。push、PR作成、`koba-merge`はしていません。`koba-run`から起動されていない場合は、このブランチで`koba-merge 193`を実行してください。

- **検証結果**：`koba-verify 193`がexit 0で通りました。lint、型チェック、単体テスト1056件がすべて緑で、件数は`baseline.txt`と同じです。
- **verifierの判定**：passです。AC-1〜AC-7をすべて「met」と判定し、follow-upはありません。
- **変更内容**：`work-items/193-domutils-advisories.patch`をそのまま適用しました。変更は`package.json`の`overrides`への`"domutils": "^4.1.0"`の追加、`package-lock.json`、`src/licenses.json`の3ファイルだけで、patch-idは仕様に書かれた値と一致します。
- **証拠ページ**：`.koba/evidence/193/report.md`（判定は`verdict.json`。headは`7b28433`）
- **コミット**（ブランチ`koba/193-domutils-advisories`）：
  - `7b28433` コード
  - `9edb05e` 証拠と判定
  - `b0696ee` 証拠からローカルのパスを除去
  - 署名はCLAUDE.mdの指示に従ってつけていません。
- **人が確認すること**
  - `package.json`と`package-lock.json`を変えているので、人の承認が必要です。
  - 仕様の「Seen when this spec was written」にある監査の件数（27件から24件へ）は古くなっています。今の`origin/main`では、本番依存の監査は3件（domutilsの系列）から0件になりました。基準の判定には影響しません。
  - `react-native-svg/css`をdomutils 4で動かすことは、実機で確認していません（未確認）。仕様に書かれているとおり、`src/`はこれをimportしていません。
- **記録**：0件。そのため「Draft retro」はありません。

**途中で判断したこと**
- 事前確認で、`npm ls domutils --all`が仕様の期待する`3.2.2`ではなく`4.1.2 invalid`を示しました。`node_modules`がサンドボックスの外で、パッチ適用後のlockfileから先にインストールされていたためと見ています。リポジトリ側の確認はすべて期待どおりで、`git apply --check`も通ったので、止めずに進めました。適用後は`invalid`が消えています。verifierも事前確認をやり直し、仕様の通常の分岐で正しいと判断しました。
- 最初の`ac6.txt`は`expo export`の結果が出る前に書いていたので作り直しました。source mapがsections形式で、そのままでは集計できなかったためです。作り直した結果、3つのパスはすべて0件です。
- `ac2.txt`の`npm ls`の出力にworktreeのフルパスが入っていました。`koba-merge`が拒否する原因になるので、`<repo root>`に置き換えて追加のコミットにしました。
