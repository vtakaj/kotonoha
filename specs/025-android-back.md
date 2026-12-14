---
id: 025
title: Android — the system back returns to the list
status: done             # draft / approved / done (only a human can set approved)
work_item: work-items/025-android-back.md
irreversible: []         # hard-to-undo decisions (data shape, visibility, authentication, public API, dependencies)
issues: [59]             # numbers of the issues this spec resolves. The pull request closes them when it is merged
human_check:             # what a human has to look at before the merge (the look of a screen, wording). Empty: the machine checks are enough
  - On the Android emulator, the system back from フレーズを足す and from practice shows the list (screenshots in a comment on the pull request)
---

## Purpose

An Android user who presses the system back (button or gesture) on a screen of the app returns to the list, as with the screen's own way out, instead of leaving the app.

## Scope

- In scope: the system back on the screens フレーズを足す, まとめて足す (the text step and the preview step), フレーズを直す (with and without the question about removal), and practice (during practice and at its end)
- Out of scope: the list (the system keeps its behaviour), the E2E flows, a real Android device. iOS has no system back; that its screens do not change is covered by the existing tests, which keep passing (AC-9)

How the tests send a press: `jest-expo` runs as iOS, where `BackHandler.addEventListener` does nothing. A test that sends a system back press replaces `BackHandler` so that it catches the `hardwareBackPress` handler the app registers, calls that handler, and checks its return value (`true` is handled). A press that never reaches a handler is not a pass for AC-7

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | On フレーズを足す, a system back press shows the list, as 閉じる does, and the press is reported as handled | A unit test in `src/App.test.tsx` that opens フレーズを足す, sends a system back press, and asserts that the list is shown and that the press was handled |
| AC-2 | On まとめて足す, a system back press shows the list, as 閉じる does, and is handled: in the step where the text is pasted, and in the step that previews the pairs | Two unit tests in `src/App.test.tsx`, one for each step, each asserting that the list is shown, that no pair was added, and that the press was handled |
| AC-3 | On フレーズを直す, a system back press shows the list, as 閉じる does: the phrase keeps its two sides, and the press is handled | A unit test in `src/App.test.tsx` that changes a side in the form, sends a system back press, and asserts that the list is shown with the phrase as before and that the press was handled |
| AC-4 | On フレーズを直す, while "このフレーズを消しますか？" is shown, a system back press closes the question as 消さない does: the question is gone, the form is still shown, the phrase is kept, and the press is handled | A unit test in `src/App.test.tsx` |
| AC-5 | During practice, a system back press shows the list, as やめる does, and is handled. The results marked before the press are kept | A unit test in `src/App.test.tsx` that marks one phrase, sends a system back press, and asserts that the list is shown and that the result of that phrase is saved |
| AC-6 | At the end of practice (今日、色づいた葉), a system back press shows the list, as 一覧に戻る does, and is handled | A unit test in `src/App.test.tsx` |
| AC-7 | On the list, a system back press is not handled by the app, so the system's own behaviour applies | A unit test in `src/App.test.tsx` that sends a system back press on the list and asserts that it was not handled |
| AC-8 | No existing test is removed or renamed | The verifier reads `git diff origin/main...HEAD -- src` and finds no removed line that starts a test (`test(`, `test.each`, `it(`, `describe(`) |
| AC-9 | The checks pass | `.koba/verify.sh` passes |

## Decisions for a human

- None
