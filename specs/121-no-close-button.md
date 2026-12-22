---
id: 121
title: No 閉じる at the bottom of フレーズを足す, まとめて足す and フレーズを直す; the back arrow closes them
status: done                 # draft / approved / done (only a human can set approved)
work_item: work-items/121-no-close-button.md
irreversible: []
issues: [336]
human_check: [on the simulator, フレーズを足す and フレーズを直す with no 閉じる at the bottom (the operator attaches screenshots in a comment on the pull request)]
---

## Purpose

#336, decided by the owner on 2026-12-22 before release 0.13.0: フレーズを足す, まとめて足す (both of its steps) and フレーズを直す (with 意味を足す) have a back arrow at the top (spec 075) and an outline button 閉じる at the bottom that does the same. The other screens close with the arrow only. The bottom 閉じる goes; the arrow stays and does what 閉じる did.

## Scope

- In scope: `src/App.tsx`, `src/App.test.tsx`, `e2e/attempts.yaml`, `e2e/edit.yaml`, `e2e/hint.yaml`, `e2e/listen.yaml`, `e2e/practice.yaml`, `e2e/register.yaml`
- Out of scope: every other file

## The change

The change is exactly what `work-items/121-no-close-button.patch` makes: apply it with `git apply work-items/121-no-close-button.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **`src/App.tsx`**: the four `Button`s labelled 閉じる go (フレーズを足す, the two steps of まとめて足す, フレーズを直す), with the style `closeApart` that only they used. The comments that pointed at 閉じる now say why the gap above まとめて足す and このフレーズを消す stays (Maestro's `hideKeyboard` taps the middle of the screen).
2. **`src/App.test.tsx`**: where a test pressed 閉じる it presses the back arrow (`back-button`); where it checked 閉じる it checks that there is none.
3. **E2E flows**: `tapOn: '閉じる'` becomes `tapOn: '戻る'` (the label of the arrow).

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/121-no-close-button.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src e2e \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/121-no-close-button.patch` |
| AC-2 | No 閉じる is left on these screens | `git grep -n "閉じる" -- src/App.tsx e2e` prints nothing, and `git grep -n closeApart -- src` prints nothing; record the outputs (empty) in `.koba/evidence/121/ac2.txt` |
| AC-3 | The tests that open and close these screens pass with the arrow | `npx jest src/App.test.tsx -t "(registration screen\|paste screen\|フレーズを直す\|closing\|share menu)"` (the pattern is `(a|b|…)`; `\|` is only the escape of the table) exits 0, and its `Tests:` line shows at least 20 passed and none failed; record that line in `.koba/evidence/121/ac3.txt` |
| AC-4 | A test fails if 閉じる comes back | In the working tree, put `<Button kind="outline" label="閉じる" onPress={() => setRegistering(false)} />` back after the まとめて足す button of フレーズを足す in `src/App.tsx` and run `npx jest src/App.test.tsx -t "the registration screen"`; record the output in `.koba/evidence/121/ac4.txt`; it must show "the registration screen" failing. Then `git checkout src/App.tsx` |
| AC-5 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/121-no-close-button.md`, `work-items/121-no-close-button.md`, `work-items/121-no-close-button.patch`, and files under `.koba/evidence/121/` |
| AC-6 | The checks pass, with the same number of tests | `.koba/verify.sh` passes; the `Tests:` line of `npx jest` shows the same total as on `git merge-base origin/main HEAD` |

New tests (0).

Existing tests that change (31), and the helper `addPhrase` (it closed フレーズを足す with 閉じる; it presses the arrow):
  - `src/App.test.tsx` › "the registration screen"
  - `src/App.test.tsx` › "a phrase is registered and the screen stays open"
  - `src/App.test.tsx` › "several phrases in a row"
  - `src/App.test.tsx` › "nothing is registered when a field is empty"
  - `src/App.test.tsx` › "the registration screen starts clean"
  - `src/App.test.tsx` › "a registered phrase is listed with both sentences and the fields are emptied"
  - `src/App.test.tsx` › "the registration screen offers pasting"
  - `src/App.test.tsx` › "the paste screen"
  - `src/App.test.tsx` › "a failed save of the batch saves nothing"
  - `src/App.test.tsx` › "back to the text, and closing"
  - `src/App.test.tsx` › "the registration screen has the new look"
  - `src/App.test.tsx` › "buttons of the top, registration and paste screens"
  - `src/App.test.tsx` › "every text has a palette colour and the typeface"
  - `src/App.test.tsx` › "the status bar is dark"
  - `src/App.test.tsx` › "closing まとめて足す shows フレーズを足す as it was left"
  - `src/App.test.tsx` › "the fields"
  - `src/App.test.tsx` › "直す opens the phrase"
  - `src/App.test.tsx` › "closing saves nothing"
  - `src/App.test.tsx` › "removing asks first"
  - `src/App.test.tsx` › "a failed removal"
  - `src/App.test.tsx` › "the look of フレーズを直す"
  - `src/App.test.tsx` › "the gear opens the settings"
  - `src/App.test.tsx` › "the phrase sets screen › adding, editing and deleting from 自分のフレーズ"
  - `src/App.test.tsx` › "the phrase sets screen › adding into a set of one's own"
  - `src/App.test.tsx` › "no screen shows kotonoha"
  - `src/App.test.tsx` › "one flat look on every screen › the phrase sets, a set, its sheet and the delete dialog, registering, pasting and editing"
  - `src/App.test.tsx` › "a phrase from the share menu (R-34, #390) › a share saves the text as the English, with no Japanese, in 自分のフレーズ, and opens 意味を足す on it"
  - `src/App.test.tsx` › "a phrase from the share menu (R-34, #390) › the same text shared again says 「もうあります」 and saves nothing; the message goes after a few seconds"
  - `src/App.test.tsx` › "a phrase from the share menu (R-34, #390) › a share while a phrase is being typed waits, so what is typed is kept"
  - `src/App.test.tsx` › "a phrase from the share menu (R-34, #390) › a share from the settings goes home and opens 意味を足す there"
  - `src/App.test.tsx` › "a phrase from the share menu (R-34, #390) › a phrase with no Japanese, among phrases that can be practised, is never a question and is not in today's amount"

E2E flows that change (6, off the gate): `e2e/attempts.yaml`, `e2e/edit.yaml`, `e2e/hint.yaml`, `e2e/listen.yaml`, `e2e/practice.yaml`, `e2e/register.yaml` (`tapOn: '閉じる'` → `tapOn: '戻る'`).

(A prototype was made on main after spec 120: lint, the type check and `npx jest` (758 tests) pass. On the simulator, フレーズを足す ends with まとめて足す and 意味を足す with このフレーズを消す; the arrow closes both.)

## Decisions for a human

- **The arrow does exactly what 閉じる did**: it already called the same function on each screen; on フレーズを直す, while 「このフレーズを消しますか？」 is asked, it first cancels the question, as before.
- **The gaps above まとめて足す and このフレーズを消す stay**, so Maestro's `hideKeyboard` does not tap them. The test of the removed gap of 閉じる is replaced by two assertions that these keep `marginTop: 60` (in "the registration screen has the new look" and "the fields").
- The E2E flows were changed but not run (E2E is off the gate).
