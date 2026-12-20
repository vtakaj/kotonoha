---
id: 079
title: Three tests of App check what they claim — the status bar on フレーズを足す, 復習する after the set is back on, and practice with only 自分のフレーズ off
status: done                 # draft / approved / done (only a human can set approved)
work_item: work-items/079-test-followups.md
irreversible: []
issues: [313, 299, 284]
human_check: []
---

## Purpose

The verifier of specs 074, 072 and 068 noted three tests that could pass without checking their point (#313, #299, #284). This spec tightens them. No app code changes.

## Scope

- In scope: `src/App.test.tsx` only — the three tests named below, and one import
- Out of scope: everything under `src/` other than that file; `e2e/`

## The changes

1. **"the status bar is dark"** (#313). After the first 閉じる from まとめて足す, the test checks the header フレーズを足す before its `bar()` check, so that check is known to run on that screen.
2. **"home has no 復習する when the only もうちょい phrase is in a set that is off"** (#299). After its present checks, the test opens the sets, turns `chunks-1` back on with `set-switch-chunks-1`, goes back to home, and checks that `dash-almost` reads `1` and `almost-review` is there.
3. **"自分のフレーズ off, the app's phrases on"** (#284). The `shown` counter and its check are removed (they could not fail), and the loop runs `PRACTICE_SIZE` times, imported from `./practiceSelection`, in place of the literal `10`.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | The status bar test checks `getByRole('header', { name: 'フレーズを足す' })` right after the first 閉じる of まとめて足す, and passes | `src/App.test.tsx`: "the status bar is dark" |
| AC-2 | The 復習する test, after turning `chunks-1` back on and returning home, checks `dash-almost` is `1` and `almost-review` is there, and passes | `src/App.test.tsx`: "home has no 復習する when the only もうちょい phrase is in a set that is off" |
| AC-3 | The practice test has no `shown` variable, loops `PRACTICE_SIZE` times, and passes | `src/App.test.tsx`: "the phrase sets screen › 自分のフレーズ off, the app's phrases on" |
| AC-4 | Only these three tests and the import of `PRACTICE_SIZE` change | `git diff origin/main...HEAD -- src/App.test.tsx` touches only the three tests and the import line |
| AC-5 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only `src/App.test.tsx`, `specs/079-test-followups.md`, `work-items/079-test-followups.md`, and files under `.koba/evidence/079/` |
| AC-6 | The checks pass | `.koba/verify.sh` passes |

(A prototype on main was tried before writing this spec: the three tests pass with the changes; typecheck and lint pass.)

## Decisions for a human

- None open.
