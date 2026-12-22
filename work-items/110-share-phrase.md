# Work item 110: A phrase from the share menu

## Request

#390 (R-34): add a phrase from the share menu of another app (Safari, a news app, a chat). The owner decided on the issue (2026-12-22): the whole text becomes the English and the Japanese stays empty, the 意味を足す screen can also correct the English, the phrase goes to 自分のフレーズ, the same text is not added twice (「もうあります」), and the native dependencies of an iOS Share Extension and an Android intent filter may be added.

## Decisions

1. The library is `expo-share-intent` 9.0.0 (SDK 58, MIT), with text and one URL as input on iOS and `text/*` on Android (assistant's choice).
2. The English is the shared text with the spaces and line breaks in a row made one space and the ends cut; the duplicate check compares that, case kept, as the paste does (assistant's choice, posted on the issue).
3. A share while something is being written or practised waits until that ends (assistant's choice, posted on the issue).
4. A phrase with no Japanese is not practised until its meaning is added (assistant's choice, posted on the issue).
5. The share-sheet name stays the plugin's default, since its option also names the native target (assistant's choice).
6. The change is kept as `work-items/110-share-phrase.patch`, made on top of specs 105 to 109 (assistant's choice).
