---
id: 073
title: The Android back closes the 3-second challenge and brings home back, as やめる does
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/073-challenge-back.md
irreversible: []
issues: [305]
human_check: []
---

## Purpose

During the 3-second challenge, the Android back closes the challenge and shows home, as やめる does, instead of leaving the app (#305).

## Scope

- In scope: `src/App.tsx` (the `hardwareBackPress` handler); `src/App.test.tsx` (one new test in the describe "the system back on Android")
- Out of scope: `src/Challenge.tsx` (it already stops speaking when it unmounts); practice and every other screen's back

## The changes

1. **The handler.** In the `hardwareBackPress` handler of `src/App.tsx`, after the `practising` case and before `return false`, when `challenge` is set: `setChallenge(null)` and `return true`. `challenge` is added to the effect's dependency list. Nothing is saved (the challenge saves nothing). Speech stops through the existing unmount effect of `Challenge`.
2. **On home again**, the back is left to the system as before (`return false`).

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | With the chunk set on, after `challenge-entry` is pressed and `challenge-card` shows, the back is handled (`true`), `challenge-card` is gone, `stopSpeaking` of `./speech` was called (a `jest.spyOn` set just before the back), the `attempts` row count is still 0 (`attemptCount(db)`), and home (`challenge-entry`) shows; a second back on home is not handled (`false`) | `src/App.test.tsx`, in "the system back on Android": "back during the 3-second challenge brings home back" |
| AC-2 | Existing tests are not changed | `git diff --numstat origin/main...HEAD -- src/App.test.tsx` shows 0 deleted lines |
| AC-3 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only `src/App.tsx`, `src/App.test.tsx`, `specs/073-challenge-back.md`, `work-items/073-challenge-back.md`, and files under `.koba/evidence/073/` |
| AC-4 | The checks pass | `.koba/verify.sh` passes |

(A prototype on main was tried before writing this spec: the new test fails without change 1 and passes with it; all 463 tests, typecheck and lint pass. The spy on `stopSpeaking` works in `src/App.test.tsx` through `import * as speech from './speech'`.)

## Decisions for a human

- None open.
