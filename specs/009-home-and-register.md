---
id: 009
title: The top screen is the list; registering is its own screen
status: done             # draft / approved / done (only a human can set approved)
work_item: work-items/009-home-and-register.md
irreversible: []         # hard-to-undo decisions (data shape, visibility, authentication, public API, dependencies)
---

## Purpose

A user who opens the app sees their phrases and can start practice with one press at the bottom of the screen; registering phrases happens on a screen of its own, several in a row.

## Scope

- In scope: the top screen (list, bottom buttons, empty state); the registration screen; the unit tests and E2E flows that register a phrase
- Out of scope: a tree on the top screen; editing or deleting a phrase; the keyboard covering the button; safe-area handling (the fixed top padding stays); the practice screen; the order of the list (newest first, as today); a navigation library or any other new dependency; changes to `src/storage/`

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | The top screen shows no input field: no element with the testID `native-input` or `target-input`, and no button 「登録」 | `src/App.test.tsx`: "the top screen has no form" |
| AC-2 | The top screen shows 「葉を足す」 whether or not there are phrases. It has the background `#FFFFFF`, the border color `#1F6F4A`, the text color `#1F6F4A` and a style `minHeight` (or `height`) of at least 56 | `src/App.test.tsx`: "葉を足す is always on the top screen" (reads the flattened styles) |
| AC-3 | With one or more phrases, the top screen shows 「練習する」 with the background `#1F6F4A`, `#FFFFFF` text and a style `minHeight` (or `height`) of at least 56. The nearest view that contains both buttons has `flexDirection: 'row'`, and 「葉を足す」 comes before 「練習する」 in the tree. With no phrases, 「練習する」 is not shown | `src/App.test.tsx`: "練習する is shown only when there are phrases" |
| AC-4 | With no phrases, once the list has been read, the top screen shows 「最初の1枚から。」 and not 「まだフレーズがありません」. With one or more phrases it shows neither | `src/App.test.tsx`: "the empty top screen" |
| AC-5 | Pressing 「葉を足す」 shows the registration screen: the header 「フレーズを足す」, the texts 「母国語」 and 「学習中の言語」 as visible labels (text elements, not only placeholders), each before its field in the tree, the fields with the testIDs `native-input` and `target-input`, 「登録」 and 「閉じる」. The app name 「kotonoha」, the tagline, the list and the two bottom buttons are not shown | `src/App.test.tsx`: "the registration screen" |
| AC-6 | 「登録」 on the registration screen has the background `#1F6F4A`, `#FFFFFF` text and a style `minHeight` (or `height`) of at least 56 | `src/App.test.tsx`: "the registration screen" (reads the flattened styles) |
| AC-7 | With both fields filled, 「登録」 saves the phrase, empties both fields, shows 「足しました」 and keeps the registration screen open. Typing in either field removes 「足しました」 | `src/App.test.tsx`: "a phrase is registered and the screen stays open" |
| AC-8 | Two phrases can be registered one after the other without leaving the screen; after 「閉じる」 the top screen lists both, the newer first, each with a pale leaf | `src/App.test.tsx`: "several phrases in a row" |
| AC-9 | With an empty field, 「登録」 shows 「両方の欄を入力してください」, saves nothing and does not show 「足しました」 | `src/App.test.tsx`: "nothing is registered when a field is empty" |
| AC-10 | 「閉じる」 returns to the top screen. Opening the registration screen again shows empty fields and neither 「足しました」 nor 「両方の欄を入力してください」 | `src/App.test.tsx`: "the registration screen starts clean" |
| AC-11 | On the app: from the empty top screen (「最初の1枚から。」, no 「練習する」), 「葉を足す」, filling both fields, 「登録」 and 「閉じる」 lead to a top screen that lists the phrase with an element with the id `leaf-pale`, and the phrase is still listed after stopping and starting the app | `e2e/register.yaml` passes; it takes the screenshots `009-home-empty`, `009-register` (after 「登録」, with 「足しました」) and `009-home`, which replaces `004-list` (a pale leaf in the list) |
| AC-12 | On the app: practice still works from the new top screen | `e2e/attempts.yaml` and `e2e/practice.yaml` pass, changed only in how they register their phrase (「葉を足す」 before the fields, 「閉じる」 after 「登録」) and in the `assertVisible: '登録'` after 「やめる」 in `e2e/practice.yaml`, which checks 「葉を足す」 instead. They keep their screenshots (`006-revealed`, `008-end`, `008-list`, `004-revealed`) |
| AC-13 | On the app: the top screen still shows the app name and the tagline | `e2e/smoke.yaml` passes without edits |
| AC-14 | `src/storage/` is unchanged and `package.json` has no new dependency | `git diff --stat $(git merge-base origin/main HEAD) -- src/storage package.json package-lock.json` prints nothing |

## Notes

- The screenshots are of states that stay until the user acts: 「足しました」 goes away only when the user types (`CLAUDE.md`: E2E does not depend on the moment)
- The existing unit tests that register a phrase from the top screen are rewritten to go through the registration screen; what they check about the list and the leaves stays, and so do their names. In particular "newer phrases appear at the top" keeps its name (spec 010 refers to it)

## Decisions for a human

- That the two buttons sit at the bottom of the top screen and stay there while the list scrolls is not checked by a test; it is judged from `009-home`

- The words 「葉を足す」, 「フレーズを足す」, 「足しました」, 「閉じる」 and 「最初の1枚から。」. 「登録」 keeps its word
- The keyboard may cover 「登録」 on a small screen; this spec does not move the button above the keyboard
