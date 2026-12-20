---
id: 075
title: フレーズを足す, まとめて足す and フレーズを直す get the back arrow at the top, as the settings, the sets and the contents have
status: done                 # draft / approved / done (only a human can set approved)
work_item: work-items/075-back-arrow.md
irreversible: []
issues: [307]
human_check: [the owner looks at フレーズを足す, まとめて足す and フレーズを直す on a build after the merge and checks that the back arrow at the top reads as the way back and that the smaller centred title looks right]
---

## Purpose

The three screens that are opened over another (フレーズを足す, まとめて足す on both steps, フレーズを直す) show the back arrow at the top left, so the way back is seen at once (#307). Today they have only 閉じる at the bottom.

This spec builds on specs 073 and 074: it is run after both are merged.

## Scope

- In scope: `src/App.tsx` (the top of the three screens, a small `BackTop` component in the same file, its styles); `src/App.test.tsx` (one new describe at the end)
- Out of scope: 閉じる on these screens (it stays); the Android back; `Settings.tsx`, `PhraseSets.tsx`, `SetContents.tsx`; `e2e/`; `design/`

## The changes

1. **The top.** On the three screens, the header `Text` (heavy 32, left) is replaced by the top that the settings use: a row of the arrow (`testID` `back-button`, role button, label 「戻る」, `Icon` `back` 24 in `palette.text`, 44×44), the title (role header, heavy 20, `flex: 1`, centred), and an empty 44×44 view on the right that keeps the title in the middle.
2. **The arrow** does what the screen's way out does today:
   - フレーズを足す: closes it (the contents show).
   - まとめて足す, both steps: closes it (フレーズを足す shows, after spec 074). Nothing is saved.
   - フレーズを直す: while the question about removal is shown, it closes the question; otherwise it closes the screen without saving. This is what the Android back does there.
3. **Styles.** `top`, `side` and `topTitle` are added to the styles of `App.tsx`, with the values of `top`, `side` and `title` in `Settings.tsx`. The `title` style (heavy 32), used only by these headers, is removed.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | On フレーズを足す, `back-button` has role button and label 「戻る」 and is 44×44, comes before the header in tree order, the last child of its row is an empty 44×44 view, the header is fontSize 20 and centred, and every text is themed; pressing it shows `set-contents` and no `native-input` | new test in `src/App.test.tsx`, describe "the back arrow on the screens under another": "フレーズを足す: the arrow shows the contents" |
| AC-2 | On まとめて足す, the text step and the preview step (after reading three pairs) have the same top; on each, pressing the arrow shows the header フレーズを足す, with no `paste-input` / no `pair-card`; nothing is saved (`mockAddManyCalls` is 0) | same describe: "まとめて足す: the arrow on both steps shows フレーズを足す, and saves nothing" |
| AC-3 | On フレーズを直す, the same top; with the question about removal shown, the arrow closes the question and the header フレーズを直す stays; a second press shows `set-contents`; nothing was removed or updated (`mockRemoveCalls`, `mockUpdateCalls` empty) even though `edit-native-input` was changed | same describe: "フレーズを直す: the arrow closes the question first, then the screen, saving nothing" |
| AC-4 | No existing test changes | `git diff --numstat origin/main...HEAD -- src/App.test.tsx` shows 0 deleted lines |
| AC-5 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only `src/App.tsx`, `src/App.test.tsx`, `specs/075-back-arrow.md`, `work-items/075-back-arrow.md`, and files under `.koba/evidence/075/` |
| AC-6 | The checks pass | `.koba/verify.sh` passes |

(A prototype on main with the changes of specs 073 and 074 applied was tried before writing this spec: no existing test fails; with the three new tests all 467 tests, typecheck and lint pass; the new tests fail without the change.)

## Decisions for a human

- None open. The title becomes heavy 20 and centred, as on the other screens with the arrow; 閉じる stays, so nothing that works today goes away.
