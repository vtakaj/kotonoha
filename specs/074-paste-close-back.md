---
id: 074
title: Closing まとめて足す goes back to フレーズを足す, the screen it was opened from
status: done                 # draft / approved / done (only a human can set approved)
work_item: work-items/074-paste-close-back.md
irreversible: []
issues: [306]
human_check: []
---

## Purpose

閉じる and the Android back on まとめて足す go one screen back, to フレーズを足す where it was opened, with what was typed there kept (#306). Today they skip フレーズを足す and show the contents.

## Scope

- In scope: `src/App.tsx` (`openPaste`, `savePairs`); `src/App.test.tsx` (one new test, and the nine existing tests named below)
- Out of scope: the screens' look; the order of the back handler; `design/wireframes.html` (a record of the screens as they were at #297); `e2e/`

## The changes

1. **Opening.** `openPaste` no longer sets `registering` to `false`, so フレーズを足す stays under まとめて足す. Its fields are not cleared.
2. **Closing.** 閉じる on both steps of まとめて足す and the Android back (the `pasting` case, unchanged) only set `pasting` to `false`, which now shows フレーズを足す.
3. **Saving.** When N組を登録 succeeds, `savePairs` sets both `pasting` and `registering` to `false`, so the contents show the new phrases, as today. A failed save stays on まとめて足す, as today.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | From the contents, after typing 「書きかけ」 in `native-input` and 「Half done」 in `target-input` and opening まとめて足す, 閉じる shows the header フレーズを足す with `native-input` still 「書きかけ」, `target-input` still 「Half done」, and no `paste-input`; its 閉じる then shows `set-contents`; nothing was saved | new test in `src/App.test.tsx`: "closing まとめて足す shows フレーズを足す as it was left" |
| AC-2 | The Android back on both steps of まとめて足す shows フレーズを足す (handled, `true`); a second back shows the list | the existing tests in "the system back on Android", renamed: "back on まとめて足す, the text step, shows フレーズを足す, and back again the list" and "back on まとめて足す, the preview step, shows フレーズを足す, and back again the list"; and "the phrase sets screen › back to the contents", which checks the header フレーズを足す after the back on まとめて足す and backs once more to `set-contents` |
| AC-3 | The other existing tests that close まとめて足す now close フレーズを足す too (one more 閉じる after it), and keep their checks | "a failed save of the batch saves nothing" and "back to the text, and closing" (each close is followed by a check of the header フレーズを足す and its 閉じる); "the status bar is dark" (checks the bar on フレーズを足す too); "the fields"; "the gear opens the settings" (checks there is no `settings-button` on フレーズを足す too); "no screen shows kotonoha" (calls `noOldName()` on フレーズを足す too) |
| AC-4 | A successful save still shows the contents with the new phrases | the existing tests of saving pairs pass unchanged (for example "adding several from 自分のフレーズ") |
| AC-5 | No other existing test changes | `git diff origin/main...HEAD -- src/App.test.tsx` touches only the tests named in AC-1 to AC-3 |
| AC-6 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only `src/App.tsx`, `src/App.test.tsx`, `specs/074-paste-close-back.md`, `work-items/074-paste-close-back.md`, and files under `.koba/evidence/074/` |
| AC-7 | The checks pass | `.koba/verify.sh` passes |

(A prototype on main was tried before writing this spec: changes 1 and 3 make exactly the nine tests above fail; with the test edits above and the new test, all 463 tests, typecheck and lint pass; the new test fails without the change.)

## Decisions for a human

- None open. Going back one screen matches the rest of the app (閉じる and the back go to the screen before).
