---
id: 014
title: The answer appears a word at a time, from the left
status: approved          # draft / approved / done (only a human can set approved)
work_item: work-items/014-answer-word-by-word.md
irreversible: []         # hard-to-undo decisions (data shape, visibility, authentication, public API, dependencies)
human_check: [the answer half shown in 014-hint.png (shown words, the faint word, and no trace of the words not shown yet), the whole answer in 014-answer.png, on a device that the pace of 0.8 seconds a word feels right, the points under Decisions for a human]
---

## Purpose

A user who is stuck in practice gets the start of the answer as a hint: after the 5 seconds, the words of the answer appear one after another from the left, and the user tries to say the rest before it is shown.

## Scope

- In scope: how the answer appears on the practice screen (`src/Practice.tsx`); its unit tests; one new E2E flow with two screenshots; the tests of earlier specs that expect the mark buttons at the moment the answer starts to appear
- Out of scope: sense groups and any step at registration; a setting to choose how the answer appears; a rule about which mark is offered after hints; smooth fading (the colour changes in steps); the 5 seconds, the time bar, the queue, the marks, the save feedback and the end screen, which stay as they are; `src/storage/**`, `src/theme.ts`, `src/leafState.ts`, `src/practiceSelection.ts`, `src/pastePairs.ts`; a new dependency

This spec builds on spec 013 (`src/theme.ts`, `answer-card`). It is implemented after spec 013 is merged.

## How the answer appears

These rules say what "the words", "a step" and the three looks mean in the criteria below.

1. **Words.** The words of a phrase are its target sentence, trimmed and split at every run of whitespace, as the regular expression `/\s+/` matches it (tabs, line breaks, U+00A0 and U+3000 included). `I can't tell how old he is.` has seven words; the last is `is.` A target without whitespace is one word. A target is never empty (registration refuses it)
2. **Phases.** Each showing of a phrase goes through three phases. *Waiting*: from the moment the phrase is shown until 5000 ms have passed; this is today's screen before the answer. *Hinting*: the answer card is shown and the words appear by steps. *Answered*: every word is shown in full; this is today's screen after the answer
3. **Steps.** Hinting begins at 5000 ms with step 1. A step follows every 800 ms. At step k the words before the k-th are *shown*, the k-th word is *fresh*, and the words after it are *hidden*. At step N + 1, for a sentence of N words, every word is shown and the phase is answered. A sentence of N words is therefore answered 5000 + 800 × N ms after it is shown
4. **Looks.** A shown word has the colour `accent`. A fresh word has the colour `textSoft`. A hidden word has the colour `card`, the colour of the card it stands on, so that it takes its place in the line but cannot be seen. All three use the typeface `fonts.heavy`. The sentence does not move when a word appears. A word not reached yet cannot be seen at all; it is not drawn faintly
5. **「答えを見る」.** Pressed while waiting or hinting, it makes the phase answered at once
6. **After the answer.** Once answered, every word stays shown while a result is being saved and after a failed save, until the next phrase is shown
7. **Again.** A phrase that comes back in the same practice (spec 006) starts again from waiting. So does the phrase shown after a mark, and after 「次へ」 following a failed save

## Acceptance criteria

`advance(ms)` below means moving Jest's fake timers forward. The phrase of the examples has the target `Nice to meet you` (four words).

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | While waiting, nothing of the answer is in the tree: no `answer-card`, no element whose testID starts with `answer-word-`. The time bar and 「答えを見る」 are shown as before | `src/Practice.test.tsx`: "nothing of the answer while waiting" (at 0 ms and at 4999 ms) |
| AC-2 | At 5000 ms the answer card is shown. Inside it each word is one `Text` with the testID `answer-word-shown`, `answer-word-fresh` or `answer-word-hidden`, in the order of the sentence, and its content is the word alone. At 5000 ms the first word is fresh and the other three are hidden | `src/Practice.test.tsx`: "the first word appears as a hint" |
| AC-3 | A step follows every 800 ms: at 5800 ms the words are shown, fresh, hidden, hidden; at 6600 ms shown, shown, fresh, hidden; at 7400 ms shown, shown, shown, fresh; at 8200 ms all four are shown. One millisecond before each of these times the words are as at the step before | `src/Practice.test.tsx`: "the words appear one by one" |
| AC-4 | The looks: a shown word has the colour `palette.accent`, a fresh word `palette.textSoft`, a hidden word `palette.card`; each has the `fontFamily` `fonts.heavy` and no `fontWeight`. The `Text` of AC-5 that holds them has itself the colour `palette.accent`, the `fontFamily` `fonts.heavy` and no `fontWeight`. The background of `answer-card` is `palette.card` | `src/Practice.test.tsx`: "the looks of the three kinds of word" |
| AC-5 | The words are parts of one `Text`, joined by single spaces, so that the line breaks fall where they fall for the whole sentence: the text content of that `Text` is `Nice to meet you` in every step of hinting and when answered | `src/Practice.test.tsx`: "the sentence is one text" (at 5000 ms, at 6600 ms and at 8200 ms; the element found by `getByText('Nice to meet you')` is the parent of the four words) |
| AC-6 | A screen reader is told only what can be seen: while hinting, the `Text` of AC-5 has an `accessibilityLabel` made of the shown and the fresh words joined by single spaces (`Nice` at 5000 ms, `Nice to meet` at 6600 ms); when answered the label is all the words joined by single spaces | `src/Practice.test.tsx`: "the label holds only the words that are visible" |
| AC-7 | While hinting, 「答えを見る」 is still shown and the mark buttons are not; the time bar is not shown; the native sentence has the look it has after the answer (spec 013: colour `textSoft`); the leaf is still shown | `src/Practice.test.tsx`: "the screen while the words appear" (at 5000 ms and at 7400 ms) |
| AC-8 | When answered, 「言えた」 and 「言えなかった」 are shown and 「答えを見る」 is not, whichever way the phase was reached | `src/Practice.test.tsx`: "the marks appear with the whole answer" (at 8200 ms; and at 8199 ms they are not shown) |
| AC-9 | 「答えを見る」 pressed while waiting shows all four words as shown at once, with the marks; after that, advancing 20000 ms changes nothing on the screen (`screen.toJSON()` is equal before and after) | `src/Practice.test.tsx`: "the whole answer at once, before the hints" |
| AC-10 | 「答えを見る」 pressed while hinting (at 5800 ms) shows all four words as shown at once, with the marks; after that, advancing 20000 ms changes nothing on the screen (`screen.toJSON()` is equal before and after) | `src/Practice.test.tsx`: "the whole answer at once, during the hints" |
| AC-11 | A target of one word (`Hello`) is fresh at 5000 ms and answered at 5800 ms. The targets `  Nice   to meet you ` and `Nice\tto\nmeet\u3000you` give the same four words as `Nice to meet you` | `src/Practice.test.tsx`: "one word" and "whitespace does not make words" |
| AC-12 | A phrase marked 「言えなかった」 that comes back starts from waiting: nothing of its answer is in the tree, and its first word is fresh 5000 ms after it is shown again. The next phrase after a mark, and after 「次へ」 following a failed save, starts from waiting too. While a result is being saved and after a failed save, all words are shown | `src/Practice.test.tsx`: "every showing starts with no hint" and "the answer stays whole while saving and after a failed save" |
| AC-13 | No timer is left when the view is closed: after unmounting the view while waiting (at 1000 ms), while hinting (at 5800 ms) and when answered, `jest.getTimerCount()` is 0 | `src/Practice.test.tsx`: "the hint timers are cleared when the view is closed" (the three cases) |
| AC-14 | The tests of earlier specs still pass. A test is edited only where it reached the answer by letting time pass and then expected or pressed a mark button, or expected 「答えを見る」 to be gone; such a test lets 5000 + 800 × N ms pass instead and still checks what it checked. Pressing 「答えを見る」 is not a replacement for letting time pass. The test "the timer is cleared when the view is closed" of spec 002 may be rewritten in the form of AC-13. No test is removed | `npm run test` passes; the pull request lists each edited test of an earlier spec with the reason |
| AC-15 | On the app: with the phrase 「彼が何歳なのか、ここにいる誰にも分からないと思います」 / `I can't tell how old he is, and I don't think anyone here can tell either.` registered, after 「練習する」 the flow waits until the element with the id `time-left` is no longer visible (timeout 10000); the screenshot `014-hint` is taken as the next step; then 「言えた」 becomes visible (`extendedWaitUntil`, timeout 30000) without pressing 「答えを見る」, and the whole sentence is visible; the screenshot `014-answer` is taken | `e2e/hint.yaml` passes; the two screenshots are in the evidence |
| AC-16 | The flows of the earlier specs pass. They are not edited, with one exception: an `assertVisible` of 「言えた」 or 「言えなかった」 that follows a wait for the answer may become an `extendedWaitUntil` of the same text | `e2e/smoke.yaml`, `e2e/register.yaml`, `e2e/attempts.yaml`, `e2e/practice.yaml`, `e2e/paste.yaml` and `e2e/look.yaml` pass; the pull request lists every changed line of an earlier flow |
| AC-17 | Only the practice screen changes. A style or a test helper that spec 013 put in a shared file may be added to there | `git diff --stat $(git merge-base origin/main HEAD) -- src/storage src/theme.ts src/App.tsx src/Leaf.tsx src/leafState.ts src/practiceSelection.ts src/pastePairs.ts package.json package-lock.json app.json` prints nothing; Check A of spec 013 (no colour outside the palette) still prints nothing |

## Notes

- The length of a step (800 ms) is a constant beside `REVEAL_MS` in `src/Practice.tsx`
- The words are nested `Text` elements inside one `Text`. A nested `Text` takes a `color` on iOS and Android; it does not reliably take `opacity`, which is why a hidden word is drawn in the colour of the card and not made transparent. `card` is a palette colour, so the test of spec 013 that walks every text for a palette colour still holds
- Maestro on iOS is expected to find a text by its accessibility label (not tried before writing the spec). With AC-6 the whole sentence is findable from the step in which its last word is fresh, 800 ms before the marks appear. A flow that finds the sentence and then asserts a mark at once relies on Maestro retrying the assertion; AC-16 allows an explicit wait there
- A screen reader does not announce a label that changes by itself, so a VoiceOver user hears the hints only by moving the focus to the answer again. Accepted in this spec
- The earlier flows wait 10 to 15 seconds for an answer of one to four words; the hints add 0.8 to 3.2 seconds, which is inside those waits
- The sentence of AC-15 has 16 words, so hinting lasts 12.8 seconds and the marks appear 17.8 seconds after the phrase is shown. If the screenshot `014-hint` is taken so late that every word is shown, the looks while hinting are covered by AC-2 to AC-7 alone, and the pull request says so
- `docs/requirements.md` is not changed here: the request refines R-2, which stays done

## Decisions for a human

- **Words, not sense groups.** Issue #43 names both. Words need nothing at registration and no change to the stored data. A sentence of 12 words is shown in full 14.6 seconds after it appears (5 seconds of waiting, then 9.6); 「答えを見る」 shortens that to one press. A target written without spaces counts as one word
- **Steps of colour, not a smooth fade; words not reached are invisible.** The owner wrote that the colour might grow stronger little by little from the left. That can also be read as the whole answer being faintly visible from the start and darkening; this spec does not do that, because a faint answer can be read at once and is no longer a hint. Here each word goes from not shown to faint to full colour, one word every 0.8 seconds. The newest word is the faint one, so the full colour moves to the right word by word
- **0.8 seconds a word, after the same 5 seconds as today.** Both numbers are judged on a device
- **The marks wait for the whole answer.** A user who said the sentence after two hints waits for the rest, or presses 「答えを見る」, and then marks. Which mark that deserves stays the user's judgement
- **No setting.** This replaces the answer appearing all at once after 5 seconds; there is no switch back, other than pressing 「答えを見る」 each time
- **New constants and testIDs** (`answer-word-shown`, `answer-word-fresh`, `answer-word-hidden`) are new to the app; no new word appears on a screen
