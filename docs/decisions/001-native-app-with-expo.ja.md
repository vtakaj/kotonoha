[English](001-native-app-with-expo.md) | 日本語

# 決定 001：ネイティブアプリを Expo（React Native）で作る

状態：2026-12-09 にオーナーが承認（このファイルを加えた PR のマージ）。土台と検証は同じ日に移した。仕様 001〜003 の機能は、仕様 004 で作り直す。

## 決定

Android と iPhone のアプリ（R-11）を、Expo（React Native）と TypeScript で、1つのコードから作る。仕様 001〜003 で作った Web アプリは置き換える。並べて残さない（R-12）。

## 理由

- **言語が TypeScript のまま。** データの形（`Phrase`、`Attempt`）、「画面は保存の窓口だけを使う」という決まり、テストの書き方を引き継げる。Flutter や、Swift と Kotlin で別々に作る方法では、何も引き継げない
- **OS の読み上げ（R-14）が使える。** `expo-speech` は、iOS では `AVSpeechSynthesisVoice`、Android では端末の読み上げエンジンを使う（[Expo Speech](https://docs.expo.dev/versions/latest/sdk/speech/)）
- **単体テストが Node で動く。** `jest-expo` が Expo SDK のネイティブ部分を模擬する（[Unit testing with Jest](https://docs.expo.dev/develop/unit-testing/)）。検証の大半は、シミュレータなしで回せる

未確認：Flutter と Kotlin Multiplatform の現状。1つめの理由だけで外した。

## 変わるもの

| 部分 | 今 | このあと |
|---|---|---|
| 画面 | React（DOM） | React Native。書き直す |
| 保存 | `src/storage/` を通した IndexedDB | 同じ窓口の裏で、端末内の SQLite（[Expo SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/)）。書き直す |
| 単体テスト | Vitest、fake-indexeddb | Jest と `jest-expo` |
| E2E の確認 | ブラウザの Playwright | iOS シミュレータと Android エミュレータの Maestro（[Expo の例](https://docs.expo.dev/eas/workflows/examples/e2e-tests/)） |
| CI | Linux のランナー | iOS には macOS のランナー（[GitHub-hosted runners](https://docs.github.com/en/actions/reference/runners/github-hosted-runners)）。このリポジトリでの費用は未確認 |

変わらないもの：仕様 001〜003 の受け入れ基準、データの形、保存は窓口だけを通すという決まり、koba の1周。今のコードは、テストを含めて約800行である。

## この決定で決めないこと

- **移す順番。** 提案：最初の作業項目で、仕様 001〜003 を同じ受け入れ基準のまま Expo で作り直す。新しい要件にはそのあとで着手する
- **検証の動かし方。** `.koba/verify.sh`、`.koba/ci-setup.sh`、証拠の画像は、ブラウザを前提にしている。シミュレータは、エージェントのサンドボックスの中では起動しない（この端末で確認：CoreSimulator が接続を拒否する）。今のブラウザと同じく、検証はサンドボックスの外で動かすことになる。検証にかかる時間は、秒から分になる
- **毎回、両方のプラットフォームを検証するか。** iOS は毎回、Android は間隔を空ける方法もある
- **ユーザー登録、サーバー、AI サービス**（R-10、R-15）。別の決定にする

## オーナーの端末に必要なもの

2026-12-09 に確認。パスワードやインストーラが要るので、ファクトリにはできない。

- Xcode 27.2 は入っているが、選択されていない。`xcode-select` がコマンドラインツールを指している。iOS 26.5 のシミュレータ環境はあるが、使える iPhone のデバイスはまだない
- Android SDK、エミュレータ、`adb` がない
