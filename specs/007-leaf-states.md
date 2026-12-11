---
id: 007
title: A phrase is a leaf that turns as it is said
status: done             # draft / approved / done (only a human can set approved)
work_item: work-items/007-leaf-states.md
irreversible: []         # hard-to-undo decisions (data shape, visibility, authentication, public API, dependencies)
---

## Purpose

A user sees, for each phrase, whether they can say it yet: in the list as a leaf, and at the end of practice as the leaves that turned today.

## Scope

- In scope: computing the state of a leaf from the saved results; the leaf in the list; the end of practice; the tagline; the colors of 「答えを見る」, the time-left bar and 「一覧に戻る」; the unit tests and E2E flows that describe the replaced behavior
- Out of scope: a tree on the top screen; a separate screen for the list or for registration; the buttons 「登録」 and 「練習する」 and the registration form; choosing or ordering the phrases of a practice by leaf state; animation when a leaf turns; an app icon; UI text in other languages; dark mode; sharing; changes to the data shapes or to `src/storage/`; new dependencies

## Words used below

- "The results of a phrase" are its saved attempts, ordered by time, oldest first.
- "The state" of a phrase is one of `pale` (「淡い」), `turning` (「色づき始め」), `turned` (「色づいた」), in that rising order.
- "A day" is a calendar day in the device's time zone. Unit tests build their times from local date parts, so they pass in any time zone.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | A phrase with no results is `pale` | `src/leaf.test.ts`: "no results is pale" |
| AC-2 | A phrase whose newest result is 「言えなかった」 is `pale`, whatever came before | `src/leaf.test.ts`: "a miss at the end is pale" |
| AC-3 | A phrase whose newest result is 「言えた」 is `turning` when the unbroken run of 「言えた」 at the end lies within one day, however many results the run has | `src/leaf.test.ts`: "said within one day is turning" |
| AC-4 | A phrase is `turned` when the unbroken run of 「言えた」 at the end covers two or more different days. A 「言えなかった」 between two days of 「言えた」 breaks the run: said on day 1, missed and then said on day 2 is `turning` | `src/leaf.test.ts`: "said on two days in a row is turned", "a miss breaks the run" |
| AC-5 | Two results 10 minutes apart on either side of local midnight are on different days; two results 23 hours apart on the same calendar day are on the same day | `src/leaf.test.ts`: "a day is a local calendar day" |
| AC-6 | The state depends only on the results: with the system clock set to two times a year apart, the same results give the same state | `src/leaf.test.ts`: "time passing alone changes nothing" (sets the clock with `jest.setSystemTime`) |
| AC-7 | In the list, each phrase has one leaf with the testID `leaf-pale`, `leaf-turning` or `leaf-turned` for its state, and the accessibility label 「淡い」, 「色づき始め」 or 「色づいた」. The leaf is an accessible element of its own: the row does not group its children into one accessible element | `src/App.test.tsx`: "the list shows the leaf of each phrase" |
| AC-8 | The leaf has the border color `#1F6F4A` in every state, the same width, height and corner radii in every state, and the background `#FFFFFF` when pale, `#6FAF88` when turning and `#1F6F4A` when turned | `src/Leaf.test.tsx`: "one shape, three fills" (reads the flattened styles) |
| AC-9 | The list does not show 「練習 N 回・言えた N 回」 for any phrase | `src/App.test.tsx`: "the list shows no counts" |
| AC-10 | When practice ends and at least one phrase's state after practice is higher than before it, the screen shows 「今日、色づいた葉」 and, for each such phrase and no other, its leaf in the new state, its sentence in the language being learned and its native sentence. 「おつかれさまでした」 is not shown | `src/App.test.tsx`: "the end of practice lists the leaves that turned" (two phrases: one said, one that reaches the limit of 3 misses; only the first is listed) |
| AC-11 | When practice ends and no phrase's state rose, the screen shows 「今日も口に出した。」 and none of 「今日、色づいた葉」, 「おつかれさまでした」 or a leaf | `src/App.test.tsx`: "the end of practice with no leaf turned" |
| AC-12 | A result whose save failed does not count for AC-10: a phrase marked 「言えた」 whose save failed, left with 「次へ」, is not listed | `src/App.test.tsx`: "a failed save does not turn a leaf" |
| AC-13 | 「一覧に戻る」 is still shown at the end of practice and returns to the list, where the leaves show the states after practice | `src/App.test.tsx`: "the list shows the new state after practice" |
| AC-14 | The top screen shows the tagline 「言えるまで、口に出す。」 and not 「覚えたいフレーズを、そらで言えるまで。」 | `src/App.test.tsx`: "the top screen shows the app name and the tagline" |
| AC-15 | 「答えを見る」 has a white background, the border color `#1F6F4A`, the same border width as 「言えなかった」, and the text color `#1F6F4A`. The filled part of the time-left bar has the background `#1F6F4A`. 「一覧に戻る」 at the end of practice has the background `#1F6F4A` and white text | "the other practice buttons and the bar use the agreed colors" (reads the flattened styles), in `src/Practice.test.tsx`; the part about 「一覧に戻る」 may be in `src/App.test.tsx` under the same name if the end of practice is drawn there |
| AC-16 | On the app: after a phrase is marked 「言えた」, the end of practice shows 「今日、色づいた葉」 with the phrase, and the list shows an element with the id `leaf-turning`, which is still there after stopping and starting the app | `e2e/attempts.yaml` passes; it takes the screenshots `007-end` (the end of practice) and `007-list` (the list with the leaf) |
| AC-17 | On the app: a newly registered phrase has an element with the id `leaf-pale` in the list | `e2e/register.yaml` passes, with this one assertion added |
| AC-18 | On the app: the top screen shows the new tagline | `e2e/smoke.yaml` passes, with its tagline assertion changed |
| AC-19 | `src/storage/` is unchanged and `package.json` has no new dependency | `git diff --stat $(git merge-base origin/main HEAD) -- src/storage package.json package-lock.json` prints nothing |

## Notes

- This spec replaces earlier criteria: the counts in the list (spec 003, spec 005 AC-7 to AC-9, spec 006 AC-15's 「練習 2 回・言えた 1 回」) and 「おつかれさまでした」 (spec 002 AC-6, spec 006 AC-9). Their unit tests and E2E assertions are rewritten to the leaf and to the new end screen: where a test checked that a result is or is not counted, it now checks the leaf's state (a saved 「言えた」 gives `leaf-turning`; a failed or missing save leaves `leaf-pale`)
- "Practice ends" in AC-10 to AC-13 means the queue became empty. 「やめる」 is unchanged: it returns straight to the list and shows no end screen
- AC-8 reads the leaf's styles, so the leaf is drawn with views, not with an image or a drawing library
- `turned` needs results on two days. It is checked in unit tests only, by giving the function results with dates; no E2E flow and no screenshot shows a turned leaf, and none may change the device clock
- The states shown in E2E (`leaf-pale`, `leaf-turning`, the end of practice) stay until the user acts, so no flow depends on the moment (`CLAUDE.md`)
- Whether the shape reads as a leaf is judged by a human from the screenshots at the merge
- Which phrases rose is decided from the saved results before practice and at its end. Today the practice screen is given only the phrases; how it learns the saved results is the implementer's choice, without changing `src/storage/`. Spec 006 makes moving on wait for the save, so every result of the practice is saved or has failed by the time the end is shown

## Decisions for a human

- A phrase said on two days with a miss on the second day before saying it is `turning`, not `turned` (AC-4): any miss sends the leaf back to pale first
- The end of practice lists only leaves that rose. A phrase that was already `turned` and was said again is not listed, and a day with no rise shows only 「今日も口に出した。」
- The testIDs `leaf-pale`, `leaf-turning`, `leaf-turned` are how tests find the leaf; they are not shown to the user
