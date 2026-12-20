---
id: 081
title: The set sheet rises above the keyboard on Android too, so its name field can be typed in
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/081-sheet-above-keyboard.md
irreversible: []
issues: [326]
human_check: [the owner opens フレーズ集をつくる and the pencil of a set of their own on an Android phone with a build after the merge, and checks that the name field and the tag field stay above the keyboard and can be typed in]
---

## Purpose

On Android the keyboard covers the name field of the set sheet (新しいフレーズ集, and the same sheet when a set is edited), so a set cannot be made (#326). The sheet should rise with the keyboard on Android as it does on iOS.

## Scope

- In scope: `src/PhraseSets.tsx` (the `KeyboardAvoidingView` of `SetSheet`); `src/App.test.tsx` (one new describe at the end, and `Keyboard` added to the `react-native` import)
- Out of scope: the look and the content of the sheet; the add, paste and edit screens (their fields are at the top of a scroll view); the delete dialog; `app.json`; `e2e/`

## The changes

1. **The view around the sheet.** The `KeyboardAvoidingView` of `SetSheet` gets `behavior="padding"` on every platform (today `'padding'` on iOS, `undefined` elsewhere) and `testID` `set-avoid`. `Platform` is no longer imported in `PhraseSets.tsx` if nothing else uses it.
2. Nothing else changes: with the keyboard down, the padding is 0 and the sheet sits at the bottom as today.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | With `Platform.OS` set to `android` (`jest.replaceProperty`), after 「フレーズ集をつくる」, `set-avoid` holds `set-sheet` and `set-name-input` and its `paddingBottom` is 0 (or not set); after a layout of height 800 at y 0 and a `keyboardDidShow` with `endCoordinates.screenY` 500, its `paddingBottom` is 300 | `src/App.test.tsx`, describe "the keyboard and the set sheet": "on Android the sheet is lifted above the keyboard" |
| AC-2 | The same on iOS with `keyboardWillShow`: `paddingBottom` 300 | same describe: "on iOS the sheet is lifted as before" |
| AC-3 | Existing tests do not change | `git diff -U0 origin/main...HEAD -- src/App.test.tsx` changes only the `react-native` import line (adding `Keyboard`) and adds lines only after the last line of the file on `origin/main` |
| AC-4 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only `src/PhraseSets.tsx`, `src/App.test.tsx`, `specs/081-sheet-above-keyboard.md`, `work-items/081-sheet-above-keyboard.md`, and files under `.koba/evidence/081/` |
| AC-5 | The checks pass | `.koba/verify.sh` passes |

(A prototype on main was tried before writing this spec: all 477 tests pass, and typecheck and lint pass. Without the change in `PhraseSets.tsx` both new tests fail: on Android the padding stays 0, and on iOS `set-avoid` is not found. The tests catch the keyboard listeners with a spy on `Keyboard.addListener` that still calls the real one, call them with the keyboard frame inside `act`, and restore the mocks after each test.)

## Decisions for a human

- None open. `padding` is the behavior that works with the edge-to-edge window on Android; `height` was not chosen because it shrinks the full-screen overlay rather than lifting the sheet.
