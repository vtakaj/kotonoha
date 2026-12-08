# 証拠: 仕様 001 フレーズを 1 件登録すると一覧に出て、再読み込みしても残る

- 検証: 合格（koba-verify の終了コード 0、2026-12-08T12:56:31Z 開始、head 2f43044）
- 検証役の判定: 通す
- 人の承認: 要る（result.json の risk。`src/storage/**` に当たる `src/storage/boundary.test.ts`、`src/storage/phraseRepository.test.ts`、`src/storage/phraseRepository.ts`）
- koba の版: v0.2.0-3-gfb35db9
- 日時: 2026-12-08T12:58:17Z

## 受け入れ基準の照合

| ID | 基準 | 確かめたもの | 判定 | 根拠 |
|---|---|---|---|---|
| AC-1 | 母国語と学習中の言語を入力して「登録」を押すと、一覧にその 1 件が両方の文とともに出る | E2E「登録したフレーズが一覧に出る」 | 満たす | 一覧が 1 件（`toHaveCount(1)`）、「ありがとう」と「Thank you」が出る、空の案内が消える。verify.log で合格 |
| AC-2 | 登録した後にページを再読み込みしても、一覧に同じ 1 件が出る | E2E「再読み込みしても残る」 | 満たす | `page.reload()` の後に 1 件で、両方の文が出る。verify.log で合格 |
| AC-3 | 登録すると、2 つの入力欄が空になる | E2E「登録したフレーズが一覧に出る」の中 | 満たす | 2 つの入力欄が `toHaveValue('')`。verify.log で合格 |
| AC-4 | どちらかの欄が空、または空白だけのときは登録されず、件数は変わらず、「両方の欄を入力してください」と出る | E2E「空の欄があると登録されない」 | 満たす | 母国語が空、学習中の言語が空、両方とも空白だけ、の 3 つで文言が出て一覧は 0 件のまま。再読み込み後も空の案内。verify.log で合格 |
| AC-5 | 2 件登録すると、新しく登録したものが一覧の上に出る | E2E「新しいものが上に出る」 | 満たす | 1 番目が「ふたつめ」、2 番目が「ひとつめ」。verify.log で合格 |
| AC-6 | 1 件もないとき、「まだフレーズがありません」と出る | E2E「最初は空の案内が出る」、`smoke-top.png` | 満たす | 文言の表示を確かめている。verify.log で合格。画像にも写っている |
| AC-7 | 保存の窓口で 1 件保存して読み戻すと、6 項目がすべて保存したとおり。`native` と `target` は前後の空白が除かれている | 単体「保存したフレーズを読み戻せる」 | 満たす | 読み戻した値が `toEqual` で一致（6 項目）。空白の除去、`ja`／`en`、UUID の形、ISO 8601 の UTC も確かめている。verify.log で単体 3 件合格（テスト名ごとの記録はない） |
| AC-8 | 画面のコンポーネントは IndexedDB を直接使わず、`src/storage/` の窓口だけを使う | 単体「画面は IndexedDB を直接使わない」 | 満たす | `src/storage/` の外の .ts／.tsx すべてに `indexedDB` と `\bidb\b` の参照がない。対象が 0 件で素通りしない確認つき。単体の合格に含まれる |
| AC-9 | 1 件登録した状態のスクリーンショットが `001-list.png` で残る | `evidence(page, '001-list')`、`001-list.png` | 満たす | 画像に「ありがとう」「Thank you」の 1 件が写り、入力欄は空（スマホの幅） |

## 触ったファイル

- result.json の changed_files：
  - `e2e/register.spec.ts`
  - `src/App.tsx`
  - `src/storage/phraseRepository.ts`
  - `src/storage/phraseRepository.test.ts`
  - `src/storage/boundary.test.ts`
  - `.koba/log/2026-12-08-04.md`〜`06.md`（記録。検証の対象外）
- 仕様にない変更：なし
  - 検証役の付記：実装のコミット 2f43044 のメッセージが「仕様 001: …」で、仕様ファイルを含むコミットと紛らわしい
- テストや検証の設定の変更：なし（`.koba/verify.sh`、`.koba/config.json`、`.claude/`、`package.json`、`package-lock.json`、`playwright.config.ts`、`vite.config.ts`、`tsconfig*.json`、`.oxlintrc.json`、`e2e/evidence.ts`、`e2e/smoke.spec.ts` は main との差分なし。skip／only なし、`forbidOnly: true`、`retries: 0`）

## スクリーンショット

![1 件登録した状態の一覧](001-list.png)

![最初の画面（空の案内）](smoke-top.png)

## 検証役の指摘

- 弱いテスト
  - AC-4：一覧が 0 件のときしか確かめていない。登録があるときに件数が増えないことは確かめていない
  - AC-7：データベース名 `kotonoha`、版 1、ストア名 `phrases`（キー `id`）と、`createdAt` が今の時刻に近いかは確かめていない。空白の除去は `createPhrase` の中にあり、`savePhrase` に直接渡すと空白つきで保存される（基準には合うと判断）
  - AC-8：文字列の正規表現による検索のみ。型だけの参照（`IDBDatabase` など）や間接的な参照は見逃す
- 証拠では確かめられなかった点
  - 検証役の環境では lint と単体テストを再実行できなかった（承認待ちで拒否）。判定は verify.log と result.json にもとづく
  - verify.log の lint の欄が空。終了コード 0 と `set -e` から合格とみられるが、出力がないのが正常かは未確認
  - `run.md` と `run.json` は前の回（停止した回）のものが残っており、今の result.json と合わない

## 人に確かめてほしいこと

- `src/storage/**` の変更（マージの前に人の承認が要る）
  - データの形と IndexedDB の名前・版・ストア：`src/storage/phraseRepository.ts`
  - 同じミリ秒の登録で `createdAt` を 1 ミリ秒ずつずらす作り（並び順を保つため。実際の登録時刻と数ミリ秒ずれうる）
- 仕様の「人が決めること」（データの形、一覧の順＝新しいものが上）が決まっているか
- verify.log の lint の欄が空なのは正常か
- 古い `run.md` と `run.json` を証拠に残すか
- 画面の見た目と言葉づかい（スクリーンショット）
