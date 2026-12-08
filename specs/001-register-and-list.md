---
id: 001
title: フレーズを 1 件登録すると一覧に出て、再読み込みしても残る
status: draft            # draft / approved / done（approved にできるのは人だけ）
work_item: work-items/001-register-and-list.md
irreversible:
  - フレーズのデータの形（段階 2 でサーバーに移すときに引き継ぐ）
  - IndexedDB のデータベース名、ストア名、版数
---

## 目的

利用者が、母国語と学習中の言語の組を 1 件登録し、あとで開いても一覧で見られるようにする。

## 範囲

- やること：登録フォーム、一覧、端末内への保存、保存の窓口（`src/storage/`）
- やらないこと：表の貼り付けによる一括登録、練習の画面、編集、削除、並べ替え、言語の選択

## データの形

| 項目 | 型 | 内容 |
|---|---|---|
| `id` | string | UUID（`crypto.randomUUID()`） |
| `native` | string | 母国語の文。前後の空白は除く |
| `target` | string | 学習中の言語の文。前後の空白は除く |
| `nativeLang` | string | 言語コード。この項目では `ja` に固定 |
| `targetLang` | string | 言語コード。この項目では `en` に固定 |
| `createdAt` | string | 登録した日時（ISO 8601、UTC） |

IndexedDB は、データベース名 `kotonoha`、版 1、ストア名 `phrases`（キーは `id`）。

## 受け入れ基準

| ID | 基準 | 確かめ方（テストの名前・シナリオ） |
|---|---|---|
| AC-1 | 母国語と学習中の言語を入力して「登録」を押すと、一覧にその 1 件が両方の文とともに出る | E2E `e2e/register.spec.ts`「登録したフレーズが一覧に出る」 |
| AC-2 | 登録した後にページを再読み込みしても、一覧に同じ 1 件が出る | E2E `e2e/register.spec.ts`「再読み込みしても残る」 |
| AC-3 | 登録すると、2 つの入力欄が空になる | E2E `e2e/register.spec.ts`「登録したフレーズが一覧に出る」の中で確かめる |
| AC-4 | どちらかの欄が空、または空白だけのときは登録されず、一覧の件数は変わらず、「両方の欄を入力してください」と出る | E2E `e2e/register.spec.ts`「空の欄があると登録されない」 |
| AC-5 | 2 件登録すると、新しく登録したものが一覧の上に出る | E2E `e2e/register.spec.ts`「新しいものが上に出る」 |
| AC-6 | 1 件もないとき、一覧の場所に「まだフレーズがありません」と出る | E2E `e2e/register.spec.ts`「最初は空の案内が出る」 |
| AC-7 | 保存の窓口で 1 件保存して読み戻すと、上の表の 6 項目がすべて保存したとおりである。`native` と `target` は前後の空白が除かれている | 単体 `src/storage/phraseRepository.test.ts`「保存したフレーズを読み戻せる」 |
| AC-8 | 画面のコンポーネントは IndexedDB を直接使わず、`src/storage/` の窓口だけを使う | 単体 `src/storage/boundary.test.ts`「画面は IndexedDB を直接使わない」（`src/storage/` の外に `indexedDB` と `idb` の参照がないことを確かめる） |
| AC-9 | 1 件登録した状態の画面のスクリーンショットが、証拠として `001-list.png` の名前で残る | E2E `e2e/register.spec.ts`「登録したフレーズが一覧に出る」の中で `evidence(page, '001-list')` を呼ぶ |

## 人が決めること

- データの形は上の表でよいか（推奨：このまま。`nativeLang` と `targetLang` は、ほかの言語の組に広げるときのために今から持つ）
- 一覧の順は、新しいものが上でよいか（推奨：はい）
