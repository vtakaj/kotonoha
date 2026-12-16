---
id: 029
title: Practice on one card — the native sentence, then the answer flows in after 2 seconds
status: done             # draft / approved / done (only a human can set approved)
work_item: work-items/029-one-card-practice.md
irreversible: []         # hard-to-undo decisions (data shape, visibility, authentication, public API, dependencies)
issues: []               # numbers of the issues this spec resolves. The pull request closes them when it is merged
human_check: [on the simulator or a device, the card while waiting and when answered, and that 2 seconds of waiting and 0.24 seconds a word feel right (the operator attaches screenshots in a comment on the pull request), the points under Decisions for a human]
---

## Purpose

This refines R-2 ("the native language is shown, and after some seconds the language being learned is shown"). The question and the answer stay on one card. The user sees the native sentence, tries to say it, and 2 seconds later the answer flows in from the left, word by word, in the place that was kept for it. Nothing on the screen moves or changes size when the answer appears.

## Scope

- In scope: the practice screen (`src/Practice.tsx`) for a phrase and for the registered sentence and the examples of chunk practice (stages 1 to 4 of spec 015); an optional `disabled` prop of `Button` and an exported constant for the height of an outline button in `src/ui.tsx`; the unit tests of these files; the E2E flows named in Notes, changed only to wait for 聞く instead of 「言えた」 or `time-left` (not a criterion; the pull request lists each changed line); the line "Details fixed in specs" of `docs/requirements.md` and `docs/requirements.ja.md` (the implementation pull request is merged by the owner)
- Out of scope: the saying of chunk practice (stage 0: the pattern three times), which stays as it is; the queue, the marks and what they save, the save feedback, the end screen, 聞く and what it speaks; the words on the mark buttons; the look A of the design proposals (colours, typeface, sticker cards), which is a later spec; `src/storage/**`, `src/theme.ts`, `src/App.tsx`, `src/Leaf.tsx`, `src/leafState.ts`, `src/practiceSelection.ts`, `src/pastePairs.ts`, `src/chunks.ts`; a new dependency

This spec replaces the timing of spec 002 (5 seconds) and of spec 014 (0.8 seconds a word, 「答えを見る」) and the two looks of the native sentence of spec 013.

## How a showing goes

"The words", "a step" and the looks shown, fresh and hidden mean what spec 014 says, with the times below.

1. **One card.** From the moment a phrase is shown, the element `answer-card` holds, in this order: the button 「もう一度流す」 (rule 9), the native sentence, the time bar (`time-left`), and the answer sentence (the `Text` of spec 014 AC-5 with its words). The leaf (or 「「〜」を替えて」 in stages 2 to 4) and the pattern chip stay above the card as today
2. **The native sentence** has the testID `native-sentence` and one look the whole time: `fontFamily` `fonts.heavy`, colour `palette.text`, `fontSize` 24, centred. It is never replaced or restyled during a showing
3. **Waiting** lasts 2000 ms from the moment the phrase is shown. Every word of the answer is hidden (colour `palette.card`), so the answer sentence already takes its full place in the card. The time bar runs from full to empty in those 2000 ms. Inside the card the bar's track has the colour `palette.raised` (the card itself is `palette.card`); its fill stays `palette.accent`. The bar of the saying (`say-time`, stage 0) keeps its track `palette.card`
4. **Hinting** begins at 2000 ms with step 1. A step follows every 240 ms. A sentence of N words is answered at 2000 + 240 × N ms
5. **The time bar after waiting** stays in the card with opacity 0, so the answer sentence does not move up
6. **The marks.** 「言えなかった」 and 「言えた」 are on the screen from the moment the phrase is shown, in the same place as when answered. Until answered they are disabled: pressing them does nothing, their `accessibilityState` has `disabled: true`, and their opacity is 0.35. When answered they are enabled with opacity 1. The same holds for the buttons of stages 2 to 4 of chunk practice
7. **聞く** keeps its place: until answered, the place under the card is held by an empty `View` with the testID `listen-space` whose height is the exported outline-button height of `src/ui.tsx`; when answered, 聞く is shown there and `listen-space` is not
8. **No 「答えを見る」.** The button is removed. The answer comes only with time
9. **もう一度流す.** A `Button` of kind `outline` with the label and `accessibilityLabel` 「もう一度流す」, aligned to the right end of the card. It is shown from the moment a phrase is shown until a mark is pressed; while a result is being saved and after a failed save it is not shown. Pressed, it starts the same showing again from waiting (time 0): every word hidden, the bar full, the marks disabled, 聞く replaced by `listen-space`. It saves nothing, calls `stopSpeaking`, and is not a showing of spec 006: the phrase can still come back as many times as spec 006 allows
10. **After a mark.** While a result is being saved and after a failed save, every word stays shown, as in spec 014. A phrase that comes back, the next phrase after a mark, and the phrase after 「次へ」 following a failed save start from waiting
11. **Constants.** `REVEAL_MS` becomes 2000 and `STEP_MS` 240 in `src/Practice.tsx`

## Acceptance criteria

`advance(ms)` below moves Jest's fake timers forward. The phrase of the examples has the target `Nice to meet you` (four words), answered at 2960 ms.

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | At 0 ms `answer-card` is in the tree and holds, in this order, 「もう一度流す」, `native-sentence`, `time-left` and the four words, all four with the testID `answer-word-hidden`. No other element outside the card has the native sentence as its text. 「もう一度流す」 has `alignSelf` `flex-end` | `src/Practice.test.tsx`: "the question and the place of the answer on one card" |
| AC-2 | `native-sentence` exists and has the style of rule 2 at 0 ms, at 2240 ms and at 2960 ms | `src/Practice.test.tsx`: "the native sentence keeps its look" |
| AC-3 | The steps: at 1999 ms all hidden; at 2000 ms fresh, hidden, hidden, hidden; at 2240 ms shown, fresh, hidden, hidden; at 2480 ms shown, shown, fresh, hidden; at 2720 ms shown, shown, shown, fresh; at 2960 ms all shown. One millisecond before each of these times the words are as at the step before | `src/Practice.test.tsx`: "the answer flows in after 2 seconds" |
| AC-4 | The time bar: a spy on `Animated.timing` sees the bar's animation started with `duration` 2000 and `toValue` 0 when a phrase is shown; the track of `time-left` has the background `palette.raised`; at 0 ms `time-left` has opacity 1; from 2000 ms on it is still in the tree, inside the card, with opacity 0. In stage 0 of chunk practice the track of `say-time` has the background `palette.card` | `src/Practice.test.tsx`: "the time bar keeps its place" |
| AC-5 | The marks at 0 ms and at 2959 ms: both are in the tree, have `accessibilityState.disabled` true and opacity 0.35, and pressing each calls `onMark` zero times and changes nothing on the screen (`screen.toJSON()` equal before and after). At 2960 ms both are enabled with opacity 1, and pressing 「言えた」 calls `onMark` once with `ok` | `src/Practice.test.tsx`: "the marks wait for the whole answer" |
| AC-6 | `listen-space` is in the tree and 聞く is not, at 0 ms and at 2959 ms; at 2960 ms 聞く is in the tree and `listen-space` is not. The height of `listen-space` is the outline-button height exported by `src/ui.tsx`, and an outline `Button` has that value as its `minHeight` | `src/Practice.test.tsx`: "聞く keeps its place"; `src/ui.test.tsx`: "the outline height is exported" |
| AC-7 | 「答えを見る」 is not on the screen at any time of a showing (0, 2000, 2960 ms), nor in `src/Practice.tsx` | `src/Practice.test.tsx`: "no 答えを見る"; `grep -c 答えを見る src/Practice.tsx` prints 0 |
| AC-8 | 「もう一度流す」 pressed at 2480 ms: right after, all four words are hidden, `time-left` has opacity 1, the marks are disabled, and the spy on `Animated.timing` sees the bar's animation started again with `duration` 2000; the words then step as in AC-3 counted from the press; `onMark` was not called and the 残り count is unchanged. Pressed when answered, after pressing 聞く, it does the same and `stopSpeaking` has been called (the speech module is mocked as in spec 019's tests) | `src/Practice.test.tsx`: "もう一度流す starts the showing again" |
| AC-9 | 「もう一度流す」 does not count as a showing: with one phrase in practice, pressing 「もう一度流す」 once in each showing and then marking 「言えなかった」, the phrase is shown exactly as many times as without the presses (the limit of spec 006), and then the end screen comes | `src/Practice.test.tsx`: "もう一度流す is not a showing" |
| AC-10 | 「もう一度流す」 is not in the tree while a result is being saved (an `onMark` that has not resolved) nor after a failed save (an `onMark` that rejects); in both, all four words are shown | `src/Practice.test.tsx`: "no もう一度流す while saving or after a failed save" |
| AC-11 | Chunk practice, in stage 1 and in stage 2 (the first example), each checked as for a phrase: the order of AC-1 inside `answer-card`; the style of AC-2 at 0 ms and when answered; the words all hidden at 1999 ms, the first fresh at 2000 ms, all shown at 2000 + 240 × N ms; `time-left` with opacity 0 from 2000 ms; the two buttons of the stage disabled with opacity 0.35 before the answer and enabled after; `listen-space` before the answer and 聞く after; no 「答えを見る」 | `src/Practice.test.tsx`: "chunk stages use the one card" |
| AC-12 | Every showing starts from waiting: a phrase marked 「言えなかった」 that comes back, the next phrase after a mark, and the phrase after 「次へ」 following a failed save have all words hidden when shown and the first word fresh 2000 ms later | `src/Practice.test.tsx`: "every showing starts on the card with nothing shown" |
| AC-13 | No timer is left when the view is closed: after unmounting while waiting (at 1000 ms), while hinting (at 2240 ms), when answered, and right after 「もう一度流す」, and then advancing 1 ms (the helper `expectNoTimerLeft` of `src/Practice.test.tsx`, which skips the zero-delay timers of the test library), `jest.getTimerCount()` is 0 | `src/Practice.test.tsx`: "the timers are cleared when the view is closed" |
| AC-14 | `Button` takes an optional `disabled`. With `disabled` true its `Pressable` is disabled, its `accessibilityState` has `disabled: true`, its opacity is 0.35 and `onPress` is not called when pressed. Without it, a button is as before | `src/ui.test.tsx` (new): "a disabled button" and "a button without disabled" |
| AC-15 | The line "Details fixed in specs" says 2 seconds until the answer starts to appear and 0.24 seconds between the words, in both languages; the rest of both files is unchanged | `git diff --numstat origin/main...HEAD -- docs/requirements.md docs/requirements.ja.md` prints `1` `1` (one line added, one removed) for each of the two files |
| AC-16 | The tests of earlier specs still pass. A test is edited only where it relies on the old times (5000 ms, 800 ms a word), on 「答えを見る」, on the marks or 聞く being absent before the answer, or on the native sentence being outside the card or changing its look; such a test is changed to the new times or rules and still checks what it checked. A test of `src/App.test.tsx` that pressed or waited for 「答えを見る」 reaches the answer with fake timers (its existing `setClock`, or `jest.useFakeTimers()` and advancing), never by waiting in real time. A test whose whole subject is 「答えを見る」 may be removed. The pull request lists each edited or removed test with the reason | `npm run test` passes; `git diff -G "^[[:space:]]*test[.(]" --name-only origin/main...HEAD -- src` prints only names among `src/Practice.test.tsx`, `src/App.test.tsx` and `src/ui.test.tsx` |
| AC-17 | Only the practice screen, `Button` and the two lines of the requirements change | `git diff --stat origin/main...HEAD -- src/storage src/theme.ts src/App.tsx src/Leaf.tsx src/leafState.ts src/practiceSelection.ts src/pastePairs.ts src/chunks.ts package.json package-lock.json app.json` prints nothing; Check A of spec 013 (no colour outside the palette) still prints nothing |

## Notes

- The design proposal this comes from shows the flow on a canvas: the native sentence on a card, a thin bar for 2 seconds, then the English word by word from the left; 聞く and the marks become usable when the answer is whole. The colours and typeface of that proposal are not part of this spec
- A word is drawn hidden in the colour of the card from the start (spec 014 Notes: a nested `Text` does not reliably take `opacity`). This is what keeps the place of the answer, so the card has its final height while waiting
- The design faded each word in and slid it 10 px to the right. That is left out: a nested `Text` cannot be moved on its own. The step from hidden to fresh to shown stays as spec 014 made it
- `listen-space` has the outline height, not the measured height of 聞く. With a very large system text size the label of 聞く may be taller and the marks move down a little when it appears. Accepted
- E2E is outside the gate and not a criterion. After this change the flows below no longer work as written, because the marks are visible (but disabled) from the start and `time-left` stays in the tree: `e2e/attempts.yaml`, `e2e/chunk.yaml`, `e2e/look.yaml`, `e2e/practice.yaml` and `e2e/listen.yaml` wait for `visible: '言えた'` and then tap it; `e2e/hint.yaml` waits for `time-left` to be not visible. They are changed to wait for 聞く, which appears only when the answer is whole (see Scope); the operator runs them by hand after the merge
- A sentence of 16 words (the one of spec 014 AC-15) is answered at 2000 + 240 × 16 = 5840 ms, 12 seconds sooner than with spec 014

## Decisions for a human

- **2 seconds, then 0.24 seconds a word.** Both come from the design proposal. With spec 014 the user had 5 seconds and then 0.8 seconds a word to say the rest before seeing it; here the answer is whole within 3 seconds for a short phrase. Judged on a device
- **No 「答えを見る」.** With the answer whole within about 3 to 6 seconds, the button is removed rather than kept. Tests that pressed it now let time pass
- **The marks are visible but disabled while the answer flows in,** so they do not appear suddenly and the screen does not move. A user cannot mark before seeing the whole answer
- **もう一度流す** was added in the design proposal, not asked for. It lets the user try again on the same phrase without marking it
- **The track of the time bar becomes `palette.raised`** inside the card, because a track of the card's own colour could not be seen
- **The words of the marks stay 「言えなかった」 / 「言えた」.** The design proposal wrote 「まだ」 / 「言えた！」; changing the words is left to the later spec of look A
- **New words and testIDs:** 「もう一度流す」 and `listen-space` are new to the app
