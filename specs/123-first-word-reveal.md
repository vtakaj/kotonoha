---
id: 123
title: In practice the first words of the answer come first, 答えを見る at the bottom shows the answer at once, the card's もう一度 goes, and the answer is left-aligned
status: approved                # draft / approved / done (only a human can set approved)
work_item: work-items/123-first-word-reveal.md
irreversible: []
issues: []
human_check: [on the simulator, the owner watches a phrase of more than three words flow in and checks that the first words stand alone for a moment before the rest, that the answer is left-aligned, that while the answer is not whole the bottom shows only 答えを見る (no 言えた or 言えなかった) and pressing it shows the whole answer and then 言えなかった and 言えた, that the card has no もう一度 and nothing happens on a tap on it; with VoiceOver on, 「答えを見る、ボタン」 is read at the bottom and the native sentence can still be reached (the operator attaches screenshots and the accessibility tree in a comment on the pull request)]
---

## Purpose

Decision 009, item 5: after the native sentence and the wait, the first words of the answer come first and the rest a little later, so the user checks the first words they said against the answer. To show the answer at once, the user presses one clear button 「答えを見る」 at the bottom, where the marks come after it; a tap on the card (spec 078) was hard to find, and the card's もう一度 (spec 029, rule 9) was not asked for and is not needed. The answer reads from the left, as it flows in. (The owner's comments on the redesign mock `design/redesign2/ladder/`.)

## Scope

- In scope: `src/Practice.tsx`, `src/Practice.test.tsx`, `src/App.test.tsx`
- Out of scope: every other file (`src/firstWords.ts` is used as it is)

## The change

The change is exactly what `work-items/123-first-word-reveal.patch` makes: apply it with `git apply work-items/123-first-word-reveal.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **`src/Practice.tsx`, the pause**: a named constant `FIRST_WORDS_PAUSE_MS = 500` (provisional). When words follow the first words (`firstWordCount`), one more step comes after the last first word: all the first words are shown, none is fresh, for 500 ms; then the rest flows in one word every 240 ms as before. No pause when the first words are the whole answer, or in first-words mode (spec 080).
2. **`src/Practice.tsx`, 答えを見る**: while nothing is being saved and the answer is not whole, the bottom shows one primary `Button` 「答えを見る」 (testID `reveal-now`) after 聞く's place, and no marks; pressing it shows the whole answer at once. Once the answer is whole, 言えなかった and 言えた are shown in its place, as before but never disabled (they are not there before). Missed (次へ / 言い直した) and the failed save (its もう一度 retries the save and stays) do not change. In first-words mode (spec 080), 答えを見る shows the first words at once, as the tap on the card did; the rest stays hidden and the marks come.
3. **`src/Practice.tsx`, the card**: the answer card is a plain `View` (`accessible={false}`): no tap on it, and no もう一度 on it (the `replay` function and its style go). The hidden answer stays no accessibility element (#507).
4. **`src/Practice.tsx`, the alignment**: the answer is left-aligned; the native sentence stays centred.
5. **Tests**: see the lists below.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/123-first-word-reveal.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/123-first-word-reveal.patch` |
| AC-2 | The rest of the answer comes 500 ms after the first words, and there is no pause when nothing follows them | `npx jest src/Practice.test.tsx -t "500 ms after the first words"` exits 0 with 1 test passed, and `npx jest src/Practice.test.tsx -t "no pause"` exits 0 with 2 tests passed; record both `Tests:` lines in `.koba/evidence/123/ac2.txt` |
| AC-3 | 答えを見る is the one button while the answer is not whole, shows it at once, and is gone once it is whole; the marks are not there before | `npx jest src/Practice.test.tsx -t "答えを見る"` exits 0 with every test passed (at least 8); record its `Tests:` line in `.koba/evidence/123/ac3.txt` |
| AC-4 | The card has no もう一度 and cannot be pressed | `npx jest src/Practice.test.tsx -t "the card has no もう一度 and cannot be pressed"` exits 0 with 1 test passed; record its `Tests:` line in `.koba/evidence/123/ac4.txt` |
| AC-5 | The answer is left-aligned; the native sentence and the delay note stay centred | `npx jest src/Practice.test.tsx -t "the answer is left-aligned"` exits 0 with 1 test passed; the delay note is checked by the existing test at `expect(styleOf(screen.getByTestId('delay-note')).textAlign).toBe('center')`, run in AC-9 |
| AC-6 | The new tests fail without the change | Save a copy with `cp -f src/Practice.tsx "$TMPDIR/Practice.tsx"`, run `git show "$(git merge-base origin/main HEAD)":src/Practice.tsx > src/Practice.tsx`, then `npx jest src/Practice.test.tsx -t "spec 123"` (the seven tests whose names end in "(spec 123)"); record the output in `.koba/evidence/123/ac6.txt`; it must show 7 tests failed and none passed. Then put the copy back with `cp -f "$TMPDIR/Practice.tsx" src/Practice.tsx`; `git diff "$(git merge-base origin/main HEAD)" -- src \| git patch-id --stable` must print the id of AC-1 again |
| AC-7 | The hidden answer is still unreadable to a screen reader (#507), and the card is still not one element | `npx jest src/Practice.test.tsx -t "a screen reader cannot read the answer while it is hidden"` exits 0 with 1 test passed, and `npx jest src/Practice.test.tsx -t "the card is not one element for a screen reader"` exits 0 with 1 test passed |
| AC-8 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/123-first-word-reveal.md`, `work-items/123-first-word-reveal.md`, `work-items/123-first-word-reveal.patch`, and files under `.koba/evidence/123/` |
| AC-9 | The checks pass, and only the two tests named below are gone | `.koba/verify.sh` passes, and its `Tests:` line counts 4 tests more than the same run on `origin/main` (759 when this draft was written: 6 added, 2 removed), and `git diff -G "^[[:space:]]*test[.(]" --name-only origin/main...HEAD -- ':(glob)src/**/*.test.ts*'` prints only `src/Practice.test.tsx` |

Tests in `src/Practice.test.tsx`:

- **New (6)**: "the rest of the answer comes 500 ms after the first words (spec 123)"; "no pause when the first words are the whole answer"; "no pause in first-words mode"; "答えを見る shows the whole answer at once (spec 123)"; "the card has no もう一度 and cannot be pressed (spec 123)"; "the answer is left-aligned (spec 123)". The two "no pause" tests guard what must not change and pass without the change too.
- **Removed (2)**, their subject is gone: "もう一度 has the refresh icon"; "もう一度 starts the showing again".
- **Renamed and rewritten to the new rule**: "no 答えを見る" → "答えを見る stays until the answer is whole (spec 123)"; "もう一度 is not a showing" → "答えを見る is not a showing (spec 123)"; "no もう一度 while saving or after a failed save" → "no 答えを見る while saving or after a failed save (spec 123)"; the group "a tap on the card" → "答えを見る" (its tests press 答えを見る; "on the whole answer it changes nothing, and もう一度 still starts over" → "on the whole answer it is gone, and nothing starts over"; "the card is not one element for a screen reader, so もう一度 inside stays reachable" → "the card is not one element for a screen reader"); "もう一度 and a tap on the card do not start the time again" → "答えを見る does not start the time again"; "a tap on the card shows the first words only" → "答えを見る shows the first words only".
- **Changed in place, same name (34)**: "mark buttons appear with the answer"; "buttons of practice"; "every text has a palette colour and the typeface"; "nothing of the answer while waiting"; "the answer flows in one word at a time"; "the looks of the three kinds of word"; "the label holds only the words that are visible"; "the screen while the words appear"; "the marks are usable with the whole answer"; "one word"; "every showing starts with no hint"; "every showing starts with no hint, after a mark and after 次へ"; "the answer stays whole while saving and after a failed save"; "the pattern words flow in like the others"; "聞く comes with the whole answer"; "the question and the place of the answer on one card"; "the native sentence keeps its look"; "the marks wait for the whole answer"; "聞く keeps its place"; "every showing starts on the card with nothing shown"; "the answer card is white, with no border"; "the timers are cleared when the view is closed"; "a phrase of a pattern shows its answer like any phrase"; "each phrase of a pattern is saved"; "while waiting, it shows the whole answer and the marks can be used"; "while the answer flows in, it shows the rest"; "the next phrase starts waiting again"; "a phrase said four times waits three seconds, and says so while waiting"; "only the first words flow in, then the marks can be used"; "a phrase missed comes back and is judged on its first words again"; "a retried save keeps the time of the mark"; "a phrase that comes back is a new card, with its own time; the time after 言えなかった is not counted"; "the time after 言えなかった is not counted when 言い直した is pressed either"; "in pattern practice the time starts after the pattern card". What changes in them: checks of disabled marks before the answer become checks that the marks are not there (`marksGone`); a press on the card or on もう一度 becomes a press on 答えを見る, and the parts that only watched もう一度 go; the card's order of children is the native sentence, the time left and the words; the look of practice buttons checks 答えを見る (primary) instead of もう一度 (outline); the times move by the pause (the helper `reveal` waits 11500 ms instead of 11000, and the tests that count the steps of the answer). No other assertion is dropped.

`src/App.test.tsx`, changed in place (4 tests and the helper `reveal`): the helper and the waits for the practice screen look for 答えを見る instead of 言えた, and `reveal` waits 11500 ms instead of 11000 (7000 + 240 × 16 + 500 = 11340 ms for the longest phrase); "back during practice shows the list and keeps the marked result" and "練習する gives the groups in order: new, missed, one try, due, then not due yet" wait for 答えを見る; "practice and the 3-second challenge: 言えた and 言えなかった have one shape and differ only in colour" checks the pair after the answer only, where it is; "a mark in practice saves the time from the card being shown to the mark, and home counts it" expects 11500 ms instead of 11000, the longer wait of `reveal`. The other waits for 言えた in this file (in helpers) become waits for 答えを見る the same way.

(A prototype was made on main 88648e6: lint, the type check and `npx jest` pass, 763 tests against 759 on main; without the change, 7 of the 7 "(spec 123)" tests fail.)

## Decisions for a human

- **0.5 s is provisional**: the value comes from the review of the redesign; is it right on the phone? It is one constant, `FIRST_WORDS_PAUSE_MS`.
- **The first words of a phrase of its own**: `firstWordCount` gives up to three words (to the first comma) when the phrase does not follow a pattern, so 「Nice to meet you」 pauses before "you". Decision 009 leaves this to a spec; is the rule of spec 052 good enough here?
- **もう一度 goes**: the owner asked for it on the mock; there is no other way to watch the answer flow in again for the same card.
- **Left alignment of the answer only**: the native sentence above stays centred. Should it follow?
