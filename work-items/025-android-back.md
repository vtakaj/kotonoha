# Work item 025: Android — the system back returns to the list

## Request

Do what is left of issue #59 after checking the app on Android. On every screen but the list, the system back (button or gesture) closes the app instead of returning to the list.

## Requirements served

- R-11 in `docs/requirements.md`: the app works on both iPhone and Android

## Background

Checked on an Android emulator (API 36, Release build) on 2026-12-14:

- The build works, and all ten Maestro flows in `e2e/` pass (after turning off the keyboard's stylus tutorial on the emulator, which covered the screen)
- The screens look as on iOS: the fonts (Zen Maru Gothic), the edge below the buttons, the launch icon. 書き出す opens the system share sheet with the pairs
- The system back on the screens フレーズを足す and 練習 (during practice) leaves the app, to the home screen of the device. The app has no handler for it (`BackHandler` is not used in `src`)

## What is already decided

1. The system back does what the screen's own way out does: 閉じる on フレーズを足す, まとめて足す (both steps) and フレーズを直す; やめる during practice; 一覧に戻る at the end of practice
2. On フレーズを直す, while the question "このフレーズを消しますか？" is shown, the back answers it as 消さない: the question goes away, the phrase is kept, and the screen stays
3. On the list, the system back keeps the system's own behaviour (it leaves the app)
4. iOS does not change
