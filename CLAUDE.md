# kotonoha — 作業の決まり

覚えたいフレーズを登録し、母国語を見て、答えが出る前に学習中の言語で言えるかを練習するアプリ。スマホで使う Web アプリ（PWA）として作る。

## 段階

1. 登録、時間差表示の練習、記録の保存（データは端末の中だけに置く）
2. フレーズ集の共有とコピー、ChatGPT からの登録 API
3. いいね、ホット、定番

## 技術

- Vite + React + TypeScript。パッケージ管理は npm
- 単体テストは Vitest（`src/**/*.test.ts(x)`）。IndexedDB は fake-indexeddb で動く
- E2E は Playwright（`e2e/*.spec.ts`）。ビルドした成果物を配信して確かめる
- E2E のスクリーンショットは `e2e/evidence.ts` の `evidence(page, 名前)` で残す
- 時間に依存する動きは、Playwright の `page.clock` や Vitest の偽の時計で時間を進めて確かめる。実時間を待たない

## コマンド

| コマンド | すること |
|---|---|
| `npm run verify` | lint、単体テスト、E2E（型の検査とビルドを含む）をまとめて実行 |
| `npm run lint` | oxlint（警告も失敗にする） |
| `npm run test` | 単体テスト |
| `npm run e2e` | E2E |

## 書き方

- 画面の文言は日本語
- 保存の処理は、画面から直接 IndexedDB を触らず、窓口（`src/storage/`）を通す。段階 2 でサーバーに差し替えるため
- コメントは、なぜそうしたかが読んで分からないところだけに書く

<!-- koba -->
## koba（ソフトウェアファクトリ）での進め方

このリポジトリは koba の上で開発する。人はその場にいない前提で進める。

- 作業の順：仕様（`/koba:spec`）→ 人の承認 → `koba-run NNN`（worktree の中で実装、検証、証拠、マージの関門まで）
- 人に確認を求めない。選択肢は「やってよい」「できない」「記録して止まる」の 3 つ
- 作業ブランチ（`koba/*`）の中では、編集、依存関係の追加、コミット、push、PR の作成を自由に行ってよい
- main に入れるのは `koba-merge` だけ。`git merge`、main への push、強制 push はしない
- 合否は `koba-verify` の終了コードで決める。検証の中身（`.koba/verify.sh`）、`.koba/config.json`、`.claude/settings.json`、承認済みの仕様は変えられない
- 進められないとき、人が直したとき、検証をすり抜けたときは、`/koba:record` で `.koba/log/` に記録する
- 1 度に流す作業項目は 1 件
- データの形（`src/storage/`）と、検証やビルドの設定を変えると、マージの前に人の承認を待つ
