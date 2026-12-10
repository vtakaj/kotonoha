---
id: 005
title: The practice screen shows whether the result was saved
status: approved         # draft / approved / done (only a human can set approved)
work_item: work-items/005-save-result-feedback.md
irreversible: []         # hard-to-undo decisions (data shape, visibility, authentication, public API, dependencies)
---

## Purpose

A user who marks a phrase knows whether the result was saved, can try again when it was not, and finds every saved result counted in the list.

## Scope

- In scope: the practice screen after a mark button is pressed (saving, saved, failed, try again), and the list shown after practice
- Out of scope: changes to the data shapes or to `src/storage/`; showing failures of registering a phrase or of reading the list; keeping a failed result to save it later; any change to the timed reveal

## Acceptance criteria

"The save" is the call the screen makes through the gateway (`attempts.add`). In unit tests it is replaced by a promise the test resolves or rejects; no test waits for real time.

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | After a mark button is pressed, 「記録しました」 is not shown while the save has not finished, and is shown once it has succeeded | `src/Practice.test.tsx`: "shows 記録しました only after the save succeeds" |
| AC-2 | While the save has not finished, the two mark buttons are not shown, and the save is requested once even if the button is pressed twice | `src/Practice.test.tsx`: "asks for one save per mark" |
| AC-3 | When the save fails, 「記録できませんでした」 and a button 「もう一度」 are shown, and 「記録しました」 is not | `src/Practice.test.tsx`: "shows the failure and offers to try again" |
| AC-4 | 「もう一度」 asks for the save again with the same phrase and the same result; when it succeeds, 「記録しました」 is shown and 「記録できませんでした」 is not | `src/Practice.test.tsx`: "tries the same result again" |
| AC-5 | 「次へ」 and 「終わる」 are shown and move on in all three states: save not finished, saved, failed | `src/Practice.test.tsx`: "moving on never waits for the save" |
| AC-6 | A state left behind does not carry over: after 「次へ」 from a failed save, the next phrase shows neither 「記録できませんでした」 nor 「記録しました」 before it is marked | `src/Practice.test.tsx`: "the next phrase starts clean" |
| AC-7 | When the user ends practice and returns to the list while a save has not finished, the list shown counts that result once the save succeeds, without restarting the app | `src/App.test.tsx`: "the list counts a result whose save finished after practice ended" |
| AC-8 | A result whose save failed is not counted in the list | `src/App.test.tsx`: "a failed save is not counted" |
| AC-9 | On the app, marking 「言えた」 still shows 「記録しました」 and the count in the list, and the count survives stopping and starting the app | `e2e/attempts.yaml` passes; it takes the screenshot `005-recorded` with 「記録しました」 visible |
| AC-10 | The other flows are unchanged | `e2e/register.yaml`, `e2e/practice.yaml`, `e2e/smoke.yaml` pass without edits |

## Notes

- The failure path has no E2E check and no screenshot: a failed save cannot be caused from a flow on the Release build. Do not add a switch to the app to cause one
- E2E flows do not assert on the moment something appears (`CLAUDE.md`). AC-9 checks only that 「記録しました」 appears

## Decisions for a human

- The words 「記録できませんでした」 and 「もう一度」
- A failed result is dropped when the user moves on without trying again. Keeping it to save later is out of scope
