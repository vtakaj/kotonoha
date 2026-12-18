[English](006-release-and-signing.md) | 日本語

# 決定 006：リリースはオーナーの Mac で作る。Android は Play App Signing を使う

状態：判断は、仕様 026 と 028 の PR のマージでオーナーが承認済み。この記録は 2026-12-16 にアシスタントが仕様からまとめた。このファイルを加える PR のマージで、記録として承認になる。項目1と5は、仕様 053（GitHub Actions からのリリース）で変えた。

## 決定

1. **ワークフローで作る。** iOS も Android も、ビルドとアップロードは、`main` でビルド番号が上がったときにワークフロー `.github/workflows/release.yml` が行う（仕様 053）。手作業の手順（`docs/release-ios.ja.md` と `docs/release-android.ja.md`）は、代わりの手順として残す。EAS は使わない
2. **版の番号。** 最初の版は 0.9.0。iOS のビルド番号と Android の `versionCode` は、アップロードのたびに1つ上げる。上げるのは `app.json` を変える PR で行う
3. **iOS。** Apple Developer Program には個人で登録した。TestFlight で配る
4. **Android。** Play App Signing を使い、アプリ署名鍵は Google に作らせる。オーナーが持つのはアップロード鍵だけで、最初のアップロードでこのアプリに登録された
5. **秘密はリポジトリに入れない。** 鍵ファイル、パスワード、Apple の Team ID は、オーナーの Mac と、`main` だけが使える GitHub の environment `release` に置く。`.gitignore` は `*.keystore` を外す

## 元に戻せないこと

- アップロードした版とビルド番号（`versionCode`）は、使い回すことも下げることもできない（仕様 026、028）
- アップロード鍵を替えるには、Google に申請してリセットしてもらう必要がある（仕様 028）

## この決定で決めないこと

- ストアに公開する時期と、掲載の内容（#63）
