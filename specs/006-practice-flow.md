---
id: 006
title: Practice goes on with one press and asks again for what could not be said
status: done             # draft / approved / done (only a human can set approved)
work_item: work-items/006-practice-flow.md
irreversible: []         # hard-to-undo decisions (data shape, visibility, authentication, public API, dependencies)
---

## Purpose

A user who practices spends the time saying phrases: one press records the result and shows the next phrase, the time left before the answer is visible, and a phrase that could not be said comes back until it is said.

## Scope

- In scope: the practice screen (queue, time-left bar, marking, stopping, layout), what the app shows around it while practice is open, and the unit tests and E2E flows that describe the replaced behavior
- Out of scope: the end screen's content; the list, the registration form and the top screen outside practice; limiting or ordering the phrases a practice starts with (it starts with all phrases in list order, as today); a setting for the 5 seconds; reduced-motion handling of the bar; dark mode; text-to-speech (R-14); undoing a mark; changes to the data shapes or to `src/storage/`; new dependencies

## Words used below

- "The queue" is the phrases still to be shown in this practice, in order. It starts as the phrases passed to the screen.
- "The save" is the call the screen makes through the gateway (`attempts.add`). In unit tests it is replaced by a promise the test resolves or rejects; no test waits for real time.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | When a mark button is pressed and the save succeeds, the next phrase in the queue is shown with its answer hidden, without any further press. 「記録しました」 and a button 「次へ」 are never shown after a successful save | `src/Practice.test.tsx`: "one press saves and shows the next phrase" |
| AC-2 | While the save has not finished, the two mark buttons are not shown, the phrase does not change, and the save is requested once even if the button is pressed twice | `src/Practice.test.tsx`: "asks for one save per mark" (two calls of the press handler inside one `act`, per `CLAUDE.md`) |
| AC-3 | When the save fails, the phrase stays, and 「記録できませんでした」, a button 「もう一度」 and a button 「次へ」 are shown | `src/Practice.test.tsx`: "a failed save stops on the phrase" |
| AC-4 | 「もう一度」 asks for the save again with the same phrase and the same result, once even if pressed twice; when it succeeds, the next phrase is shown | `src/Practice.test.tsx`: "trying again saves the same result and goes on" |
| AC-5 | 「次へ」 after a failed save goes on without saving; the queue is changed as it would be for the chosen result (AC-6, AC-7) | `src/Practice.test.tsx`: "going on after a failed save" |
| AC-6 | A phrase marked 「言えた」 leaves the queue | `src/Practice.test.tsx`: "a phrase that was said does not come back" |
| AC-7 | A phrase marked 「言えなかった」 moves to the end of the queue and is shown again after the phrases ahead of it, with its answer hidden and a fresh 5 seconds. Each time it is marked, one save is requested | `src/Practice.test.tsx`: "a phrase that could not be said comes back at the end" |
| AC-8 | A phrase is shown at most 3 times in one practice: after its third 「言えなかった」 it leaves the queue | `src/Practice.test.tsx`: "a phrase is asked at most 3 times" |
| AC-9 | When the queue is empty, 「おつかれさまでした」 and 「一覧に戻る」 are shown. With one phrase marked 「言えなかった」 once and then 「言えた」, practice ends after the second mark | `src/Practice.test.tsx`: "practice ends when the queue is empty" |
| AC-10 | While a phrase is shown, the screen shows 「残り N」, where N is the number of phrases in the queue including the current one; N does not change when a phrase is moved to the end, and goes down by one when a phrase leaves | `src/Practice.test.tsx`: "shows how many phrases are left" |
| AC-11 | While the answer is hidden, an element with testID `time-left` and accessibility role `progressbar` is shown; once the answer is shown (after 5 seconds or by 「答えを見る」) it is not | `src/Practice.test.tsx`: "the time-left bar is shown only while the answer is hidden" (fake timers) |
| AC-12 | A button with the accessibility label 「やめる」 is shown while a phrase is shown, in every state (answer hidden, answer shown, saving, failed). Pressing it closes practice and shows the list; results already saved are counted, and a save still running is counted once it succeeds | `src/Practice.test.tsx`: "やめる closes practice in every state"; `src/App.test.tsx`: "the list counts a result whose save finished after practice ended" (stops with 「やめる」) |
| AC-13 | While practice is open, the app name 「kotonoha」 and the tagline are not shown; they are shown again after practice is closed | `src/App.test.tsx`: "the title is hidden during practice" |
| AC-14 | The mark buttons, 「答えを見る」, 「もう一度」 and 「次へ」 are at least 56 points high, and 「やめる」 is at least 44 by 44 points. The two mark buttons have the same width and height, with 「言えなかった」 on the left and 「言えた」 on the right | `src/Practice.test.tsx`: "buttons are large enough to press" (reads the flattened styles) |
| AC-15 | On the app: a phrase marked 「言えなかった」 is shown again, marking it 「言えた」 ends practice, and the list shows 「練習 2 回・言えた 1 回」, which survives stopping and starting the app | `e2e/attempts.yaml` passes; it takes the screenshots `006-revealed` (answer and the two mark buttons) and `006-count`. The flow waits for the answer to appear by itself or taps 「答えを見る」 only where the flow does not depend on doing so within the 5 seconds |
| AC-16 | On the app: the answer still appears by itself, and 「やめる」 returns to the list | `e2e/practice.yaml` passes |
| AC-17 | Registration and the top screen are unchanged | `e2e/register.yaml` and `e2e/smoke.yaml` pass without edits |
| AC-18 | 「言えた」 has the background `#1F6F4A` and white text. 「言えなかった」 has a white background, a border `#1F6F4A` and text `#1F6F4A`. The native sentence while the answer is hidden, and the answer once shown, have font weight 600; the native sentence once the answer is shown has the color `#5F5F5F` | `src/Practice.test.tsx`: "the mark buttons and the sentences use the agreed colors" (reads the flattened styles) |

## Notes

- This spec replaces earlier criteria: spec 002 AC-5 and AC-6 (「次へ」 and 「終わる」 after the answer), spec 003's 「記録しました」 after a mark, and spec 005 AC-1 and AC-3 to AC-6. Their unit tests are rewritten or removed, and `e2e/attempts.yaml` and `e2e/practice.yaml` are edited. Tests of the timed reveal (spec 002 AC-3, AC-4, AC-7) stay and still pass
- Layout that a test cannot pass or fail is judged by a human from the screenshots at the merge: the native sentence is the largest text and sits in the middle of the screen, the buttons sit at the bottom, and after the answer the native sentence is in the secondary color with the answer below it
- No E2E flow takes a screenshot of, or asserts on, the state before the answer appears: that state lasts 5 seconds, and `CLAUDE.md` rules out E2E checks that depend on the moment (records 2026-12-09-04 and 2026-12-11-02). The hidden state and the bar are covered by AC-7 and AC-11 in unit tests
- The bar shrinks from full width to nothing over the 5 seconds. Its width over time is not asserted in tests; AC-11 checks only that it is there and that it goes away
- E2E flows do not assert on the moment something appears (`CLAUDE.md`). `e2e/attempts.yaml` does not assert that the answer is hidden when the phrase comes back; that is AC-7 in the unit tests
- The failure path has no E2E check: a failed save cannot be caused from a flow on the Release build. Do not add a switch to the app to cause one

## Decisions for a human

- Moving on now waits for the save (spec 005 let the user move on at once). The save is local and a failure offers 「次へ」, so practice is never blocked for good
- The words 「残り N」 and 「やめる」, and reusing 「次へ」 for going on after a failed save
- The limit of 3 showings per phrase in one practice
- After a failed save followed by 「次へ」, a phrase chosen as 「言えなかった」 still comes back, although nothing was saved for that showing
