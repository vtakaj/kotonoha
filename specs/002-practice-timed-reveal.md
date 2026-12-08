---
id: 002
title: Practice shows the native sentence, then reveals the answer after a few seconds
status: done             # draft / approved / done (only a human can set approved)
work_item: work-items/002-practice-timed-reveal.md
irreversible: []         # hard-to-undo decisions (data shape, visibility, authentication, public API, dependencies)
---

## Purpose

Let the user practise registered phrases: see the native-language sentence, try to say it in the language being learned, and then see the answer a few seconds later.

## Scope

- In scope: a 「練習する」 button on the list screen, a practice view that shows one phrase at a time, the timed reveal, a button to reveal at once, moving to the next phrase, the end-of-practice message
- Out of scope: saving the result of a practice, choosing which phrases to practise, shuffling, changing the number of seconds in the app, speech, changes to `src/storage/`

## Behaviour

- Order of practice: the same as the list (newest first)
- Seconds until the answer appears: 5
- While the answer is hidden, the practice view shows the native sentence and 「答えを見る」
- When the answer is shown, the view shows both sentences and 「次へ」 (on the last phrase, 「終わる」)
- After the last phrase, the view shows 「おつかれさまでした」 and 「一覧に戻る」

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | With no phrases registered, 「練習する」 is not shown | E2E `e2e/practice.spec.ts` "no practice button when there are no phrases" |
| AC-2 | With one or more phrases, pressing 「練習する」 shows the native sentence of the first phrase in the list, and the sentence in the language being learned is not on the screen | E2E `e2e/practice.spec.ts` "practice starts with the answer hidden" |
| AC-3 | The answer is still hidden 4.9 seconds after the phrase appears, and is shown at 5 seconds | E2E `e2e/practice.spec.ts` "the answer appears after 5 seconds" (advances `page.clock`; does not wait in real time) |
| AC-4 | Pressing 「答えを見る」 before 5 seconds have passed shows the answer at once | E2E `e2e/practice.spec.ts` "the answer can be revealed early" |
| AC-5 | Pressing 「次へ」 shows the next phrase with its answer hidden, and its 5 seconds start from that moment | E2E `e2e/practice.spec.ts` "the next phrase starts hidden with a fresh timer" (advances the clock 4.9 s after 「次へ」 and checks the answer is still hidden) |
| AC-6 | After the last phrase, pressing 「終わる」 shows 「おつかれさまでした」, and pressing 「一覧に戻る」 shows the list and the registration form again | E2E `e2e/practice.spec.ts` "practice ends and returns to the list" |
| AC-7 | Leaving the practice view before the 5 seconds have passed leaves no timer running (no state update after the view is gone) | Unit `src/Practice.test.tsx` "the timer is cleared when the view is closed" (fake timers) |
| AC-8 | No file under `src/storage/` is changed | The changed-file list in `.koba/evidence/002/result.json` |
| AC-9 | Screenshots are kept as evidence: the answer hidden (`002-hidden.png`) and the answer shown (`002-revealed.png`) | Calls `evidence(page, '002-hidden')` and `evidence(page, '002-revealed')` inside `e2e/practice.spec.ts` |

## Decisions for a human

- Is 5 seconds acceptable as the fixed time? (Recommended: yes for now; making it adjustable is a later item)
- Is list order (newest first) acceptable as the practice order? (Recommended: yes for now; shuffling is a later item)
- Are the screen words acceptable: 「練習する」「答えを見る」「次へ」「終わる」「おつかれさまでした」「一覧に戻る」?
