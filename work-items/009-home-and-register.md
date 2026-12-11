# Work item 009: The top screen is the list; registering is its own screen

## Request

When the app starts, the user sees their phrases and one large button to practice. The form for registering a phrase moves to its own screen, opened from the top screen, and stays open so that several phrases can be added in a row.

## Requirements served

R-1 in [docs/requirements.md](../docs/requirements.md) (registering a phrase). Where the form sits is not in the requirements; the owner decided it on 2026-12-11 from the design draft.

## Background

Today the top screen starts with the two input fields and 「登録」; 「練習する」 and the list come below them. Practice is what the app is used for every day, and it is neither the first thing on the screen nor within reach of the thumb. The input fields have placeholders and no visible labels.

## What is already decided

1. The top screen shows the app name, the tagline, the list with leaves, and at the bottom the buttons 「葉を足す」 (left, outlined in `#1F6F4A`) and 「練習する」 (right, filled with `#1F6F4A`), each at least 56 points high
2. With no phrases, the top screen shows 「最初の1枚から。」 in place of 「まだフレーズがありません」, and 「練習する」 is not shown
3. The top screen has no input fields
4. 「葉を足す」 opens the registration screen: the title 「フレーズを足す」, the visible labels 「母国語」 and 「学習中の言語」 above their fields, the button 「登録」 (filled with `#1F6F4A`, at least 56 points high) and the button 「閉じる」
5. After a phrase is registered the screen stays open, the fields are emptied and 「足しました」 is shown; it goes away when the user types again
6. With an empty field, 「両方の欄を入力してください」 is shown and nothing is registered, as today
7. 「閉じる」 returns to the top screen, which lists what was registered
8. The app name and the tagline are not shown on the registration screen
9. No navigation library and no other dependency is added; `src/storage/` does not change
