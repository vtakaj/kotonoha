[English](store-privacy.md) | 日本語

# ストア申告の回答（プライバシー・年齢レーティング・暗号化）

両ストアに出すときの申告の回答と、その根拠です。2026年12月22日時点のアプリについて書いています。内容は[プライバシーポリシー](privacy-policy.ja.md)とそろえています。アプリの機能が変わったら（とくにクラウドや共有の機能、R-24・R-25）、このページとポリシーを一緒に見直します。

「未確認」は、公式の説明では確かめきれず、提出の画面で確かめる点です。

## 前提：アプリがすること

| 機能 | 使っているもの | 申告への影響 |
|---|---|---|
| フレーズ・練習記録・設定の保存 | `expo-sqlite`（端末内のデータベース、`src/storage/database.ts`） | 端末の外に出ないので「収集」に当たらない |
| 通知 | `expo-notifications`、`app.json` で `enableRemoteNotifications: false`。端末内で予約するだけ（`src/dailyNotice.ts`） | 外部サーバーを使わない |
| 共有メニュー | `expo-share-intent`（受け取った文を端末内に保存） | 端末の外に出ない |
| 読み上げ | `expo-speech`（端末の音声合成） | マイクは使わない |
| ネットワーク通信 | なし（`src/` に `fetch` や外部URLへの通信はない） | — |
| 広告・分析・クラッシュ収集 | なし（`package.json` の `dependencies` に該当するものはない） | — |
| アカウント | なし | — |

## Apple：App Privacy

- **回答：データを収集しない。** トラッキングもしない。
- **根拠：** Apple は「収集」を、データを端末の外に送り、要求を処理するのに必要な時間より長くアクセスできる状態にすること、と定めている。端末の中だけで処理するデータは開示しなくてよい。（公式：https://developer.apple.com/app-store/app-privacy-details/ ）
- **プライバシーポリシーのURL：** 必須（同じページ）。日本語の掲載情報には `docs/privacy-policy.ja.md`、英語の掲載情報には `docs/privacy-policy.md` の URL を入れる。
- **プライバシーマニフェストとの一致：** `npx expo prebuild --platform ios` で作られる共有メニューの `ios/ShareExtension/PrivacyInfo.xcprivacy`（中身は `expo-share-intent` の `plugin/build/ios/writeIosShareExtensionFiles.js` の `getPrivacyInfoContent()`）は、集めるデータが空（`NSPrivacyCollectedDataTypes: []`）、トラッキングなし（`NSPrivacyTracking: false`）で、上の回答と合う。アプリ本体のマニフェストは `pod install` のときに作られるため、まだ確かめていない（未確認）。

## Google：データセーフティ

- **回答：収集するデータなし、共有するデータなし。**
- **根拠：** Google は「収集」を、データをアプリから端末の外に送ること、と定めている。端末の中だけで処理するデータは開示しなくてよい。データを集めないアプリでも、フォームの提出とプライバシーポリシーのリンクは必要。（公式：https://support.google.com/googleplay/android-developer/answer/10787469 ）
- **転送中の暗号化・データ削除の質問：** 収集か共有に「はい」と答えたときだけ出る見込み（未確認）。出た場合は、送るデータがないことに沿って答える。
- **プライバシーポリシー：** ストアの掲載情報と、アプリの中の両方にリンクが必要。情報を扱わないアプリでも必要。（公式：https://support.google.com/googleplay/android-developer/answer/9859455 ）アプリの中のリンクは、まだない（設定画面に足す。#475・#478 と一緒に進める）。

## Apple：年齢レーティング

- **回答：** 機能の質問（ユーザー生成コンテンツ、ソーシャルメディア、メッセージとチャット、位置の共有、広告、自由なウェブアクセス）はすべて「なし」。成人向けの内容、医療、性的表現、暴力、偶然性の要素もすべて「なし」。
- **根拠：** Apple のユーザー生成コンテンツは「利用者が作った内容を広く配ること」。自分のフレーズはほかの利用者に見せないので当たらない（共有メニューからの受け取りも、ほかの人に配らないので当たらないと考える。公式の明記はなく、未確認）。（公式：https://developer.apple.com/help/app-store-connect/reference/age-ratings ）
- **見込み：** 4+（Apple が出す値は未確認）。

## Google：コンテンツレーティング（IARC の質問票）

- **回答：** カテゴリは教育・参考に当たるもの。利用者どうしのやり取りや、利用者が作った内容を見せる機能は「なし」。暴力などの内容はすべて「なし」。
- **根拠：** 新しいアプリと、内容が変わる更新では回答が必要で、不正確な回答は削除や停止の理由になる。（公式：https://support.google.com/googleplay/android-developer/answer/9859655 ）カテゴリ名と質問の正確な文言は公式の説明になく、Play Console の画面で確かめる（未確認）。
- **見込み：** 全年齢向け（未確認）。

## Apple：輸出コンプライアンス（暗号化）

- **回答：** 免除に当たらない暗号化は使っていない。`app.json` の `ios.config.usesNonExemptEncryption: false` で、Info.plist の `ITSAppUsesNonExemptEncryption` が `NO` になり、提出のたびの質問を省ける。
- **根拠：** アプリは通信をせず、独自の暗号化もしていない。Apple は、書類が要らない場合は Info.plist に書いておけば毎回の質問に答えなくてよい、としている。判断の誤りの責任は開発者にある。（公式：https://developer.apple.com/help/app-store-connect/manage-app-information/overview-of-export-compliance ）
- **米国への年次の自己分類報告：** 要らない見込み。報告の対象は、量販品として扱う暗号化の品目を自己分類したときで（BIS：https://www.bis.gov/learn-support/encryption-controls/mass-market ）、このアプリは暗号化の機能を持たない。「報告は要らない」と直接書いた公式の説明は見つかっていない（未確認）。

## 必須の連絡先

| 項目 | Apple | Google |
|---|---|---|
| プライバシーポリシーのURL | 必須 | 必須（掲載情報とアプリ内） |
| サポートのURL | 必須。実際の連絡先に通じること（公式：https://developer.apple.com/help/app-store-connect/reference/app-information/platform-version-information ） | 任意 |
| メールアドレス | — | 必須（公式：https://support.google.com/googleplay/android-developer/answer/9859152 ） |

サポートのURLには、日本語の掲載情報には `docs/support.ja.md`、英語の掲載情報には `docs/support.md` を使う。メールアドレスは #478 で決める。

## 提出の前に画面で確かめること

1. Apple の輸出コンプライアンスの質問と、免除の扱い。
2. IARC の質問票のカテゴリ名と質問。
3. データセーフティで、暗号化と削除の質問が出ないか。
