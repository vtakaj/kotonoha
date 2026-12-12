---
id: 015
title: Chunk practice — say the pattern, then compose with it four times
status: approved          # draft / approved / done (only a human can set approved)
work_item: work-items/015-chunk-practice.md
irreversible: []         # hard-to-undo decisions (data shape, visibility, authentication, public API, dependencies)
issues: [45]             # numbers of the issues this spec resolves. The pull request closes them when it is merged
human_check: [the saying screen in 015-say.png, the first composition in 015-ask.png and 015-answer.png (pattern words yellow, the rest white), a changed sentence in 015-changed.png, the ten patterns with their glosses and thirty sentences in the table "The chunks", the new words on the screens listed under Decisions for a human, on a device that 3 seconds a repetition feels right]
---

## Purpose

A user whose phrase is built on a pattern such as `I'm about to ~` practises the pattern itself: says it aloud three times, composes the registered sentence, and composes three more sentences with the 「〜」 changed.

## Scope

- In scope: a module that holds the chunks and finds the chunk of a sentence; the saying phase and the group of four compositions on the practice screen; unit tests; one E2E flow with four screenshots
- Out of scope: patterns whose 「〜」 is not at the end; a way for the user to add, edit or switch off chunks; generating sentences; recording anything about the three changed sentences; chunk practice for a phrase that comes back in the same practice; a button to skip the saying; sound or speech recognition; the top, registration and paste screens and the end of practice; `src/storage/**`, `src/theme.ts`, `src/leafState.ts`, `src/practiceSelection.ts`, `src/pastePairs.ts`; a new dependency

This spec builds on specs 013 and 014 and is implemented after both are merged. "A showing" and its phases (waiting, hinting, answered), "words", and the looks of a word are those of spec 014.

## The chunks

`src/chunks.ts` holds exactly these ten chunks, in this order. Each has a pattern, a gloss, and three examples (a native and a target sentence each).

| Pattern | Gloss | Examples |
|---|---|---|
| `I'm about to ~` | ちょうど〜するところ | ちょうど電話するところです / `I'm about to make a call.`<br>ちょうど会議に入るところです / `I'm about to join a meeting.`<br>ちょうどそれを送るところです / `I'm about to send it.` |
| `I'm still working on ~` | まだ〜に取り組んでいる | まだ資料を作っています / `I'm still working on the slides.`<br>まだその不具合を直しています / `I'm still working on that bug.`<br>まだ見積もりを作っています / `I'm still working on the estimate.` |
| `I'm figuring out how to ~` | 〜する方法を考えている | テストのやり方を考えています / `I'm figuring out how to test it.`<br>費用を減らす方法を考えています / `I'm figuring out how to cut the cost.`<br>説明のしかたを考えています / `I'm figuring out how to explain it.` |
| `I'm planning to ~` | 〜するつもり | 来週それを公開するつもりです / `I'm planning to release it next week.`<br>金曜は休むつもりです / `I'm planning to take Friday off.`<br>明日彼らに聞くつもりです / `I'm planning to ask them tomorrow.` |
| `It depends on ~` | 〜次第 | 予算次第です / `It depends on the budget.`<br>天気次第です / `It depends on the weather.`<br>お客さんの返事次第です / `It depends on the customer's answer.` |
| `The hard part is ~` | 難しいのは〜 | 難しいのは時間を見つけることです / `The hard part is finding the time.`<br>難しいのは最初の一歩です / `The hard part is the first step.`<br>難しいのはシンプルに保つことです / `The hard part is keeping it simple.` |
| `I couldn't make it to ~` | 〜に出られなかった | 昨日の会議に出られませんでした / `I couldn't make it to yesterday's meeting.`<br>朝会に出られませんでした / `I couldn't make it to the stand-up.`<br>懇親会に出られませんでした / `I couldn't make it to the party.` |
| `I'll walk you through ~` | 〜を順に説明する | 手順を順に説明します / `I'll walk you through the steps.`<br>変更点を順に説明します / `I'll walk you through the changes.`<br>画面を順に説明します / `I'll walk you through the screen.` |
| `I came across ~` | 〜をたまたま見つけた | たまたま便利なツールを見つけました / `I came across a useful tool.`<br>たまたま古いメモを見つけました / `I came across an old note.`<br>たまたま似た問題を見つけました / `I came across a similar problem.` |
| `We're still looking for ~` | 引き続き〜を探している | 引き続き原因を探しています / `We're still looking for the cause.`<br>引き続き会場を探しています / `We're still looking for a venue.`<br>引き続きもっと良い方法を探しています / `We're still looking for a better way.` |

## Rules

1. **The fixed part.** The fixed part of a pattern is the pattern without its last word `~`: for `I'm about to ~` it is the three words `I'm about to`
2. **The chunk of a sentence.** A sentence and a fixed part are compared word by word (words as in spec 014), ignoring case and treating `’` as `'`. A sentence has a chunk when its first words are the words of the fixed part and at least one more word follows. `I'm about to head out.` and `i’m  about to go` have the chunk `I'm about to ~`; `I'm about to` and `I'm about.` have none. If the fixed parts of two chunks fit, the one with more words is the chunk. The words of a sentence that stand in the place of the fixed part, its first k words for a fixed part of k words, are its pattern words
3. **A group.** When a phrase whose target has a chunk is shown for the first time in a practice, it is shown as a group: the saying, then four compositions. Composition 1 is the phrase itself. Compositions 2, 3 and 4 are the three examples of the chunk, in their order; an example whose target equals the target of the phrase (compared as in rule 2) is still shown, as a showing of its own
4. **The saying.** It lasts 9000 ms: three repetitions of 3000 ms. Nothing is pressed. At 9000 ms composition 1 is shown
5. **A composition.** Each composition is a showing as in spec 014, starting from waiting when it is shown. In composition 1 a mark is saved as today, with the save feedback of spec 005. In compositions 2 to 4 a mark saves nothing; either mark shows the next composition, and after composition 4 the next phrase of the queue; a second press before the next render does nothing
6. **Coming back.** A phrase marked 「言えなかった」 in composition 1 goes to the end of the queue as today (spec 006), after its compositions 2 to 4 are done. When it is shown again it is shown alone: no saying, no examples, no strip
7. **「残り N」** counts phrases as today and does not change inside a group
8. **「やめる」** closes practice from the saying and from every composition

## Acceptance criteria

`advance(ms)` means moving Jest's fake timers forward. "The example phrase" has the native 「ちょうど出かけるところです」 and the target `I'm about to head out.`

| ID | Criterion | How to verify (test name or scenario) |
|---|---|---|
| AC-1 | `src/chunks.ts` exports `chunks`, equal to the table "The chunks": ten entries in that order, each with exactly the fields `pattern`, `gloss` and `examples`, and each example with exactly `native` and `target` | `src/chunks.test.ts`: "the chunks of the spec" (the whole list is compared with a literal in the test) |
| AC-2 | `chunkFor(target, list = chunks)` returns the chunk of a sentence by rule 2, or `undefined`: the four sentences named in rule 2 give the results named there; `Hello` and an empty string give `undefined`; every example of every chunk gives its own chunk | `src/chunks.test.ts`: "the chunk of a sentence" and "every example has its own chunk" |
| AC-3 | With two fixed parts that fit, the longer wins | `src/chunks.test.ts`: "the longer fixed part wins" (the test passes a list with `I'm ~` and `I'm about to ~` as the second argument, in both orders) |
| AC-4 | Practice with the example phrase starts with the saying: the text 「まず、この型を3回、声に出そう」, the pattern `I'm about to ~` (colour `accent`, typeface `heavy`) and the gloss 「ちょうど〜するところ」 (colour `textSoft`) inside an element with the testID `pattern-card` whose background is `card`, and the text 「バーが3回流れたら、作文に進みます」. `pattern-card` is not `accessible`, so that the pattern and the gloss stay texts of their own. The native sentence, the leaf, 「答えを見る」, the mark buttons and `answer-card` are not shown. 「残り 1」 and 「やめる」 are shown | `src/Practice.test.tsx`: "a phrase with a chunk starts with the saying" |
| AC-5 | The saying counts by time: three elements with the testIDs `say-dot-done` or `say-dot-todo`, and a text 「N回目」. From 0 ms: no dot done, 「1回目」; from 3000 ms: one done, 「2回目」; from 6000 ms: two done, 「3回目」. One millisecond before 3000 and 6000 the dots and the text 「N回目」 are as before. A bar with the testID `say-time` (track `card`, fill `accent`, the fill has the testID `say-time-fill`) is shown throughout | `src/Practice.test.tsx`: "the saying counts three repetitions" |
| AC-6 | At 9000 ms composition 1 is shown, waiting: the native sentence of the phrase, its leaf, the time bar `time-left` and 「答えを見る」; nothing of the saying (`pattern-card`, the dots, `say-time`) is shown. At 8999 ms the saying is still shown | `src/Practice.test.tsx`: "the first composition follows the saying" |
| AC-7 | The saying and every composition show a strip with the testID `chunk-steps` holding the five texts 「声に出す」, 「作文1」, 「作文2」, 「作文3」, 「作文4」 in that order. The item of the current step has the background `accent` and the text colour `ground`; the others have the background `card` or `raised` and a text colour of `textSoft` or `text` | `src/Practice.test.tsx`: "the strip shows the step" (in the saying and in compositions 1 and 3) |
| AC-8 | Every composition shows, in all three phases, an element with the testID `pattern-chip` holding the text 「型」 and the pattern `I'm about to ~`. Compositions 2 to 4 also show the text 「「〜」を替えて」 and no leaf | `src/Practice.test.tsx`: "the pattern stays in view" |
| AC-9 | A composition is a showing of spec 014, timed from the moment it is shown. Composition 1 (five words): nothing of the answer at 4999 ms; the first word fresh at 5000 ms; no marks at 8999 ms; the marks at 9000 ms. Composition 2 (`I'm about to make a call.`, six words): the first word fresh at 5000 ms, the marks at 9800 ms and not at 9799 ms. In both, 「答えを見る」 shows the whole answer and the marks at once | `src/Practice.test.tsx`: "a composition shows its answer like any phrase" |
| AC-10 | In the answer of a composition, a shown pattern word (rule 2: the first k words) has the colour `accent` and a shown word after them has the colour `text`; this replaces rule 4 of spec 014 for those words only. Fresh and hidden words are as in spec 014. For the example phrase: `I'm`, `about`, `to` are `accent`; `head`, `out.` are `text`. For a phrase with the target `i’m  about to say what I'm about to do`: `i’m`, `about`, `to` are `accent` and every later word, the second `I'm` included, is `text`; the words are shown as they were registered. The `Text` that holds the words keeps the style spec 014 gives it | `src/Practice.test.tsx`: "the pattern is told apart in the answer" (composition 1 and composition 2, when answered) and "the pattern words are the first words" |
| AC-11 | A mark in composition 1 calls `onMark` once with the id of the phrase and the result, and then shows composition 2: the native sentence 「ちょうど電話するところです」, waiting. A failed save shows 「記録できませんでした」 with 「もう一度」 and 「次へ」 as today; 「次へ」 shows composition 2; 「もう一度」 that succeeds shows composition 2, and `onMark` was then called twice with the same arguments | `src/Practice.test.tsx`: "the first composition is saved" and "a failed save in a group" (both buttons) |
| AC-12 | A mark in compositions 2, 3 and 4 does not call `onMark`, whichever mark it is. After composition 2 comes 「ちょうど会議に入るところです」, after composition 3 「ちょうどそれを送るところです」, after composition 4 the next phrase of the queue, or the end of practice when the queue is empty | `src/Practice.test.tsx`: "the changed sentences leave no record" (composition 1 is marked 「言えた」 in every run. Run A: one phrase, 「言えた」 three times, then the end of practice. Run B: two phrases, 「言えなかった」 three times, then the native sentence of the second phrase. `onMark` is called once in each run, for composition 1). "two presses do not skip a composition" (two presses of 「言えた」 inside one `act` in composition 2 show composition 3, not composition 4) |
| AC-13 | A phrase marked 「言えなかった」 in composition 1 is shown again after its compositions 2 to 4 and after the other phrases of the queue, alone: no saying, no strip, no chip, every shown word in the answer `accent`. A mark there is saved as today, and the limit of three showings (spec 006) counts the group as the first | `src/Practice.test.tsx`: "a phrase that comes back is practised alone" |
| AC-14 | 「残り N」 shows the same number from the saying to composition 4 of one group, and one less at the next phrase after 「言えた」 in composition 1 | `src/Practice.test.tsx`: "the count stays inside a group" (two phrases, the first with a chunk) |
| AC-15 | A phrase whose target has no chunk is practised as today, with nothing of this spec on the screen: no saying, no `chunk-steps`, no `pattern-chip`, every shown word `accent` | `src/Practice.test.tsx`: "a phrase without a chunk is unchanged" |
| AC-16 | 「やめる」 calls `onClose` from the saying and from composition 3. When the view is unmounted during the saying (at 4000 ms), the animation of the bar is stopped and no timer is left: `jest.getTimerCount()` is 0 | `src/Practice.test.tsx`: "leaving a group" |
| AC-17 | Every `Text` on the saying screen and in the compositions has a palette colour and the typeface `fonts.body` or `fonts.heavy`, and no `fontWeight` | `src/Practice.test.tsx`: "every text of a group has a palette colour and the typeface" (the saying; composition 1 waiting and answered; composition 2 waiting and answered), with the helper spec 013 uses for the same check |
| AC-18 | The end of practice is unchanged: a phrase with a chunk whose leaf rose is listed there as today; the three examples are never listed | `src/Practice.test.tsx`: "the end screen does not list the examples" |
| AC-19 | On the app: with the example phrase registered, the first step after 「練習する」 takes the screenshot `015-say`; the flow asserts nothing that is shown for a limited time only (the texts of the saying are covered by AC-4 and AC-5); it asserts `I'm about to ~`, which stays in view from the saying to the last composition; it waits until 「まず、この型を3回、声に出そう」 is not visible (timeout 20000) and takes `015-ask` as the next step; it never taps 「答えを見る」; it waits for 「言えた」 (`extendedWaitUntil`, timeout 30000) and takes `015-answer`; after 「言えた」, 「「〜」を替えて」 and 「ちょうど電話するところです」 are visible (screenshot `015-changed`); waiting for 「言えた」 and tapping it three more times leads to the end of practice with 「一覧に戻る」 | `e2e/chunk.yaml` passes; the four screenshots are in the evidence |
| AC-20 | The tests and flows of earlier specs pass and are not edited: none of their phrases has a chunk (`chunkFor` gives `undefined` for every target they use) | `npm run test` passes; `e2e/smoke.yaml`, `e2e/register.yaml`, `e2e/attempts.yaml`, `e2e/practice.yaml`, `e2e/paste.yaml`, `e2e/look.yaml` and `e2e/hint.yaml` pass; `git diff --stat $(git merge-base origin/main HEAD) -- e2e` names `e2e/chunk.yaml` only; in `git diff $(git merge-base origin/main HEAD) -- src/Practice.test.tsx src/App.test.tsx` no line is removed, or the pull request names each removed line and why |
| AC-22 | An example equal to the phrase is shown again: with the phrase 「ちょうどそれを送るところです」 / `I'm about to send it.`, composition 4 shows that native sentence with 「作文4」 as the current step, waiting, with nothing of the answer in the tree; its first word is fresh 5000 ms after it is shown | `src/Practice.test.tsx`: "an example equal to the phrase" |
| AC-21 | Nothing is stored and nothing is added to the app's dependencies | `git diff --stat $(git merge-base origin/main HEAD) -- src/storage src/theme.ts src/leafState.ts src/practiceSelection.ts src/pastePairs.ts package.json package-lock.json app.json` prints nothing; Check A of spec 013 (no colour outside the palette) prints nothing |

## Notes

- The lengths (3000 ms a repetition, three repetitions) are constants in `src/Practice.tsx` or in a file beside it. The group may live in its own component file; the files under `src` that may not change are those of AC-21
- Whether the bar of the saying runs once in 9 seconds or three times in 3 seconds each is judged from `015-say` and on a device; the mockup lets it run three times. Its animation is not checked by the unit tests, like the time bar of spec 002
- The examples are not `Phrase`s: they have no id, are never passed to `onMark` and never reach the gateway
- `~` in a pattern is the ASCII tilde; 「〜」 in Japanese text (the glosses, 「「〜」を替えて」) is the wave dash U+301C
- An example with an apostrophe (`the customer's answer`, `yesterday's meeting`) is matched by rule 2 like any sentence; a phrase typed on a phone often has `’`, which is why rule 2 treats the two alike
- Spec 014's rule that a showing is answered 5000 + 800 × N ms after it is shown holds for each composition, so a group whose answers are never asked for lasts 9 seconds plus four such waits; 「答えを見る」 shortens each
- `015-say` must be taken within the 9 seconds of the saying and `015-ask` within the 5 seconds of waiting. If a step comes late, the screenshot shows a later screen; the looks are then covered by the unit tests alone, and the pull request says so (as for `013-ask`). In the flow, texts with `'` are written in double quotes
- A screen reader reads the pattern and the gloss on the saying screen; the count 「N回目」 changes by itself and is not announced. Accepted here
- The mockups are on the owner's private canvas (issue #45). They show a 「残り 7」 pill and sizes that are examples only

## Decisions for a human

- **Ten patterns, thirty sentences, written for this spec.** The patterns are everyday work phrases with the 「〜」 at the end. Please read the table: approving the spec approves each gloss and sentence
- **How a phrase gets chunk practice.** By its first words. A phrase that happens to begin with a pattern always gets the group on its first showing in a practice; there is no switch. That includes sentences where the words mean something else (`I came across the street.`)
- **Two phrases with the same pattern** in one practice each get the group, with the same three sentences
- **A long practice.** A group lasts 9 seconds plus four compositions. A practice of ten phrases (spec 010) that all have a chunk takes about 8 minutes if every answer is waited for
- **3 seconds a repetition**, 9 seconds in all, with no way to skip
- **Only the registered sentence is recorded.** The three changed sentences do not touch the leaf, whichever mark is pressed. They still show 「言えた」 and 「言えなかった」, so that all four compositions work alike; one button 「次へ」 would be the other way
- **A phrase that comes back is practised alone**, so one practice does not repeat the same group
- **Yellow for the pattern, white for the rest** in the answer of a composition
- **Every practice repeats the group.** A phrase with a chunk starts with the saying each time it is practised, also when its leaf is 色づいた. Whether the group should become rarer as the leaf turns is left for later
- **New words on the screens:** 「まず、この型を3回、声に出そう」, 「N回目」, 「バーが3回流れたら、作文に進みます」, 「声に出す」, 「作文1」 to 「作文4」, 「型」, 「「〜」を替えて」
