---
id: 090
title: The end of practice counts the phrases said aloud and lists every phrase practised, with 言えた or 言えなかった
status: approved             # draft / approved / done (only a human can set approved)
work_item: work-items/090-end-screen-practised.md
irreversible: []
issues: [376, 377]
human_check: [the owner checks on a 375 x 812 iPhone, after a practice where no leaf grows and after one where some do, that the heading 「Nフレーズ、口に出した！」 fits on one line with a two-digit N, that the count line under it, the section 練習したフレーズ and its rows (small leaf, English over Japanese, the label 言えた or 言えなかった on the right) read well and do not look like things to press, and that the wording feels cheering]
---

## Purpose

After practice the screen often shows only 「今日も口に出した。」 and ホームに戻る (#377). The end screen lists only the phrases whose leaf grew in this practice, and since spec 083 a leaf grows only on a new day, so a practice of phrases already said today, or of phrases missed, lists nothing. The owner expects every phrase practised in the session to be listed, with 言えた or 言えなかった. #376 asks for a cheering heading that tells what was done, tied to a count or the phrases said, instead of 「今日も口に出した。」.

Output time comes first (`docs/requirements.md`, principles): the screen stays display-only and adds no button. 言えた is "can say it now": the label is the last mark of this practice, not a state that lasts.

## Scope

- In scope: `src/Practice.tsx`; `src/Practice.test.tsx`; `src/App.test.tsx`
- Out of scope: `src/Challenge.tsx`, `src/leafState.ts`, `src/Leaf.tsx`, `src/theme.ts` (no new colour), `src/ui.tsx`, `src/textStyles.ts`, `src/App.tsx` and every other file under `src/`; the storage; `docs/` (decision 008 item 8 stays true: the phrases whose leaf grew are headed 「今日、言えた」); `design/`; `e2e/` (both flows still find 「今日、言えた」). Not in this spec: the practice screen before the end, the calendar, home

## The changes

All in the end screen of `src/Practice.tsx` (`finished`). `src/App.tsx` renders `Practice` in one place, for every practice: 練習する, 今日のひとこと目, the scene chips, 復習する and 型の練習. 3秒で言える？ has its own screen (`src/Challenge.tsx`) and does not change.

1. **Practised phrases.** A phrase is practised when at least one of its marks in this practice was saved. Each practised phrase counts once. Its result is its last saved mark of this practice (`ok` → 言えた, `ng` → 言えなかった). Its leaf is its state now (`leafState` of the attempts before practice and the marks saved in it). A mark whose save failed counts for nothing, as today.
2. **The heading** (top of the scroll view, heavy 26, `text`): 「{N}フレーズ、口に出した！」, N the number of practised phrases. Under it, body 16 `textSoft` (`end-counts`): 「言えた {a}・言えなかった {b}」, a and b the practised phrases by result (a + b = N; a zero is shown as 0).
3. **今日、言えた** (`end-turned`), only when a leaf grew: the practised phrases whose leaf grew, as today (leaf 80, target body 20 `text` over native body 16 `textSoft`). Its heading 「今日、言えた」 becomes a section heading, heavy 20 `text` (it was the screen heading, heavy 34).
4. **練習したフレーズ** (`end-practised`), only when a practised phrase did not grow: heading 「練習したフレーズ」 heavy 20 `text`; one row per such phrase (`practised-<phrase id>`), in the order the phrases were first shown in this practice: a Leaf of its state now, size 32; the target, heavy 17 `text`, over the native, body 14 `textSoft`; on the right a label (`end-mark-ok` or `end-mark-ng`), radius 12, padding 2 and 10, no edge (only shown, spec 089): 「言えた」 heavy 13 `text` on `sticker2`, or 「言えなかった」 body 13 `textSoft` on `flat`. A phrase listed under 今日、言えた is not listed again, so every practised phrase appears exactly once on the screen.
5. **Nothing saved** (every save failed and was passed with 次へ): the heading is 「口に出した！」 and the line under it 「記録できませんでした」 (`end-counts`); neither section is shown.
6. **The rest stays.** The sections are inside the `ScrollView`; ホームに戻る (primary) stays below it and is the only button. 「今日も口に出した。」 is shown nowhere.

## Acceptance criteria

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | With phrases turned before (said on 1 and 2 June) and a practice on 3 June where おはよう is said and ありがとう missed three times: the screen shows 「2フレーズ、口に出した！」, `end-counts` reads 「言えた 1・言えなかった 1」, no `end-turned`, and the texts of `end-practised` are, in order, 練習したフレーズ, Good morning, おはよう, 言えた, Thank you, ありがとう, 言えなかった; `practised-a` has `leaf-turned` and `practised-b` `leaf-turning`, both width 32; the only button is ホームに戻る, which closes | `src/Practice.test.tsx`, describe "the end screen lists what was practised": "with no leaf grown, the heading counts the phrases and every phrase is listed once, first shown first" |
| AC-2 | おはよう missed then said, ありがとう missed three times (5 marks saved): 「2フレーズ、口に出した！」 and 「言えた 1・言えなかった 1」 | same describe: "the count is by the last mark of each phrase in this practice" |
| AC-3 | With no attempts before, おはよう said and ありがとう missed three times: the first two texts are the heading and the count line; 今日、言えた comes before 練習したフレーズ; `end-turned` holds 今日、言えた, Good morning, おはよう with a leaf of width 80; `end-practised` holds 練習したフレーズ, Thank you, ありがとう, 言えなかった; Good morning is on the screen once | same describe: "a leaf that grew is under 今日、言えた, the others under 練習したフレーズ, and no phrase twice" |
| AC-4 | Both phrases said for the first time: 「言えた 2・言えなかった 0」, `end-turned` shown, no `end-practised` | same describe: "when every leaf grew there is no 練習したフレーズ" |
| AC-5 | Every save failed: 「口に出した！」, `end-counts` 「記録できませんでした」, no `end-turned`, no `end-practised`, no Good morning, ホームに戻る shown | same describe: "a phrase whose save failed is not counted or listed; with nothing saved there is no list" |
| AC-6 | Pattern practice of two patterns of two phrases each, all turned before, three said and the last missed three times: 「4フレーズ、口に出した！」, 「言えた 3・言えなかった 1」, the targets in `end-practised` in the order of the patterns | same describe: "pattern practice ends with the same list" |
| AC-7 | The look of change 2, 3 and 4: heading heavy 26 `text`; count line body 16 `textSoft`; 今日、言えた heavy 20 `text`; 練習したフレーズ heavy 20 `text`; target heavy 17 `text`; native body 14 `textSoft`; 言えた heavy 13 `text` on `sticker2`, 言えなかった body 13 `textSoft` on `flat`, both radius 12, padding 2 and 10, with no border width; the rows inside the `ScrollView`, ホームに戻る outside; every text themed | same describe: "the look of the end screen with the list" |
| AC-8 | The existing tests listed below change only as described there; every other existing test passes unchanged | The verifier reads `git diff -U0 origin/main...HEAD -- src/Practice.test.tsx src/App.test.tsx` and checks that every changed hunk lies in a test named in the list below or in the new describe at the end of `src/Practice.test.tsx` |
| AC-9 | 「今日も口に出した。」 is gone from the app | `git grep -n "今日も口に出した" -- src/Practice.tsx` prints nothing |
| AC-10 | Nothing else changes | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/090-end-screen-practised.md`, `work-items/090-end-screen-practised.md`, and files under `.koba/evidence/090/` |
| AC-11 | The checks pass | `.koba/verify.sh` passes |
| AC-12 | With both phrases turned before, a practice on 3 June where おはよう (shown first) is missed, then ありがとう is said, then おはよう is said: the targets in `end-practised` are Good morning, then Thank you (the order first shown, not the order finished), with labels 言えた and 言えた | same describe: "the list follows the order first shown, not the order finished" |

Existing tests that change (the heading text, and the sections they look in; nothing else they check changes):

- `src/Practice.test.tsx`: "a phrase is asked at most 3 times", "every text on the end screen with no leaf" and "もう一度 is not a showing" (「今日も口に出した。」 → 「1フレーズ、口に出した！」); "practice ends when the queue is empty" (the heading it checks is absent before the end: 「1フレーズ、口に出した！」); "the end of practice lists only the phrases whose state rose" (the leaves and texts are looked for within `end-turned`, and Thank you is found in `end-practised`)
- `src/App.test.tsx`: "the end of practice lists the leaves that turned" (within `end-turned`; Thank you once, in `end-practised`); "the end of practice with no leaf turned" (「1フレーズ、口に出した！」; no `end-turned`; the pale leaf is in `end-practised`); "a failed save does not turn a leaf" (「口に出した！」); "a phrase that could not be said stays pale" (the heading it checks is absent: 「1フレーズ、口に出した！」)

(A prototype was tried on origin/main before writing this spec: all 571 tests pass (564 there, 7 new; AC-12 was added after it), and typecheck and lint pass. With `src/Practice.tsx` of origin/main, the 7 new tests and 7 of the changed ones fail; "practice ends when the queue is empty" and "a phrase that could not be said stays pale" pass there, as they check that a heading is absent.)

## Decisions for a human

- A phrase whose leaf grew is listed under 今日、言えた only, not again under 練習したフレーズ, so each phrase is on the screen once; together the two sections list every practised phrase. The alternative, one list of all with the big leaves above it, shows the grown phrases twice.
- The heading counts the phrases of this practice, not of the day; the day's total is on the calendar. 「口に出した！」 counts a phrase missed too: it was said aloud, which is the point of the app.
- 「今日、言えた」 goes from the screen heading (34) to a section heading (20), as the count heading now tops the screen; the leaves and texts under it do not change. The heading is 26 so that 「10フレーズ、口に出した！」 fits one line at 375 points (not measured on a device: see human_check).
- The labels use existing colours: 言えた on `sticker2` (the mint of 続けて), 言えなかった on `flat` in `textSoft`, so a miss is quiet and not red. No new palette role.
- With nothing saved, 「口に出した！」 with 「記録できませんでした」 (the wording the practice screen already uses for a failed save), instead of a count of 0.
- Decision 008 item 8 (「今日、言えた」 heads the phrases whose leaf rose) is still true and is not edited.
