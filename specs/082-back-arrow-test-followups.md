---
id: 082
title: The back-arrow tests check the arrow's icon, and that まとめて足す opens on the text step again
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/082-back-arrow-test-followups.md
irreversible: []
issues: [324]
human_check: []
---

## Purpose

Spec 075 put the back arrow on フレーズを足す, まとめて足す and フレーズを直す. Its verifier noted two points the tests do not check (#324): the arrow's icon, and that まとめて足す, opened again after the arrow, starts on the text step. This spec adds those checks. The app does not change.

## Scope

- In scope: `src/App.test.tsx`, describe "the back arrow on the screens under another" only
- Out of scope: every file under `src/` other than `src/App.test.tsx`; `e2e/`

## The changes

1. **`expectTop`**, after the check of the size of `back-button`: the `icon-back` inside it (found with `includeHiddenElements: true`) has width 24, and the strokes under `icon-back` include `palette.text` (`propsUnder('icon-back')`, `processColor(palette.text)`), as the settings test checks its arrow.
2. **"まとめて足す: the arrow on both steps shows フレーズを足す, and saves nothing"**: right after まとめて足す is pressed the second time and before `readText(THREE)`, `paste-input` is there and there is no `pair-card`.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | `expectTop` checks the width 24 and the colour `palette.text` of `icon-back`, and the three tests that use it pass | `src/App.test.tsx`, describe "the back arrow on the screens under another" |
| AC-2 | The まとめて足す test checks `paste-input` there and no `pair-card` right before `readText(THREE)`, and passes | same describe: "まとめて足す: the arrow on both steps shows フレーズを足す, and saves nothing" |
| AC-3 | Only these lines are added; nothing is deleted | `git diff -U0 origin/main...HEAD -- src/App.test.tsx` deletes nothing and adds 4 lines, all inside that describe |
| AC-4 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only `src/App.test.tsx`, `specs/082-back-arrow-test-followups.md`, `work-items/082-back-arrow-test-followups.md`, and files under `.koba/evidence/082/` |
| AC-5 | The checks pass | `.koba/verify.sh` passes |

(A prototype on main was tried before writing this spec: the three tests pass, and typecheck and lint pass. With the arrow's icon at size 20 in `App.tsx`, the three tests fail.)

## Decisions for a human

- None open.
