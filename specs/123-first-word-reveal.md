---
id: 123
title: In practice the first words of the answer come first, a screen reader can show the answer at once, and the answer is left-aligned
status: draft                 # draft / approved / done (only a human can set approved)
work_item: work-items/123-first-word-reveal.md
irreversible: []
issues: []
human_check: [on the simulator, the owner watches a phrase of more than three words flow in and checks that the first words stand alone for a moment before the rest, that the answer is left-aligned, and that the card's spacing is as on main (the button, placed over the whole card, adds no gap); with VoiceOver on, 「答えをすぐ出す、ボタン」 is read on the card while the answer is not whole, pressing it shows the whole answer, and もう一度 and the native sentence can still be reached (the operator attaches a screenshot and the accessibility tree in a comment on the pull request)]
---

## Purpose

Decision 009, item 5: after the native sentence and the wait, the first words of the answer come first and the rest a little later, so the user checks the first words they said against the answer. A person using a screen reader can show the answer at once, as a tap on the card does. The answer reads from the left, as it flows in.

## Scope

- In scope: `src/Practice.tsx`, `src/Practice.test.tsx`
- Out of scope: every other file (`src/firstWords.ts` is used as it is)

## The change

The change is exactly what `work-items/123-first-word-reveal.patch` makes: apply it with `git apply work-items/123-first-word-reveal.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **`src/Practice.tsx`, the pause**: a named constant `FIRST_WORDS_PAUSE_MS = 500` (provisional). When words follow the first words (`firstWordCount`), one more step comes after the last first word: all the first words are shown, none is fresh, for 500 ms; then the rest flows in one word every 240 ms as before. No pause when the first words are the whole answer, or in first-words mode (spec 080).
2. **`src/Practice.tsx`, the button**: while the answer is not whole, a `Pressable` with `accessibilityRole="button"` and the label 「答えをすぐ出す」 covers the card, under its other children; pressing it shows the whole answer, as a tap on the card does (spec 078). The card stays `accessible={false}`, and the hidden answer stays no accessibility element (#507).
3. **`src/Practice.tsx`, the alignment**: the answer is left-aligned; the native sentence stays centred.
4. **`src/Practice.test.tsx`**: five new tests, and the times of existing tests moved by the pause.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/123-first-word-reveal.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/123-first-word-reveal.patch` |
| AC-2 | The rest of the answer comes 500 ms after the first words, and there is no pause when nothing follows them | `npx jest src/Practice.test.tsx -t "500 ms after the first words"` exits 0 with 1 test passed, and `npx jest src/Practice.test.tsx -t "no pause"` exits 0 with 2 tests passed; record both `Tests:` lines in `.koba/evidence/123/ac2.txt` |
| AC-3 | A screen reader can show the answer at once with a button, which is gone once the answer is whole | `npx jest src/Practice.test.tsx -t "a screen reader can show the answer at once"` exits 0 with 1 test passed; record its `Tests:` line in `.koba/evidence/123/ac3.txt` |
| AC-4 | The answer is left-aligned; the native sentence and the delay note stay centred | `npx jest src/Practice.test.tsx -t "the answer is left-aligned"` exits 0 with 1 test passed (it also checks the native sentence); record its `Tests:` line in `.koba/evidence/123/ac4.txt`. The delay note is checked by the existing test at `expect(styleOf(screen.getByTestId('delay-note')).textAlign).toBe('center')`, run in AC-8 |
| AC-5 | The new tests fail without the change | Save a copy with `cp -f src/Practice.tsx "$TMPDIR/Practice.tsx"`, run `git show "$(git merge-base origin/main HEAD)":src/Practice.tsx > src/Practice.tsx`, then `npx jest src/Practice.test.tsx -t "spec 123"` (the three tests whose names end in "(spec 123)"); record the output in `.koba/evidence/123/ac5.txt`; it must show 3 tests failed and none passed. Then put the copy back with `cp -f "$TMPDIR/Practice.tsx" src/Practice.tsx`; `git diff "$(git merge-base origin/main HEAD)" -- src \| git patch-id --stable` must print the id of AC-1 again |
| AC-6 | The hidden answer is still unreadable to a screen reader (#507), and the card is still not one element | `npx jest src/Practice.test.tsx -t "a screen reader cannot read the answer while it is hidden"` exits 0 with 1 test passed, and `npx jest src/Practice.test.tsx -t "the card is not one element for a screen reader"` exits 0 with 1 test passed |
| AC-7 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/123-first-word-reveal.md`, `work-items/123-first-word-reveal.md`, `work-items/123-first-word-reveal.patch`, and files under `.koba/evidence/123/` |
| AC-8 | The checks pass, and no test is gone | `.koba/verify.sh` passes, and its `Tests:` line counts 5 tests more than the same run on `origin/main` (759 when this draft was written), and `git diff -G "^[[:space:]]*test[.(]" --name-only origin/main...HEAD -- ':(glob)src/**/*.test.ts*'` prints only `src/Practice.test.tsx` (the added tests) |

New tests (5): `src/Practice.test.tsx` › "the rest of the answer comes 500 ms after the first words (spec 123)"; "no pause when the first words are the whole answer"; "no pause in first-words mode"; "a screen reader can show the answer at once with a button (spec 123)"; "the answer is left-aligned (spec 123)". The two "no pause" tests guard what must not change, so they pass without the change too; the other three fail without it (AC-5).

Existing tests that change (20), none removed and no assertion dropped:

- The times move by the pause, for the phrase 「Nice to meet you」 (first words "Nice to meet") and the pattern phrases: the helper `reveal` waits 11500 ms instead of 11000; "the answer flows in one word at a time" (also checks the pause), "the looks of the three kinds of word", "the label holds only the words that are visible", "the marks are usable with the whole answer", "every showing starts with no hint", "every showing starts with no hint, after a mark and after 次へ", "the answer stays whole while saving and after a failed save", "the pattern words flow in like the others", "聞く comes with the whole answer", "the native sentence keeps its look", "the marks wait for the whole answer", "聞く keeps its place", "もう一度 starts the showing again" (also checks the pause), "the answer card is white, with no border", "a phrase of a pattern shows its answer like any phrase"; in "the time of a card (R-31)": "a retried save keeps the time of the mark", "a phrase that comes back is a new card, with its own time; …", "the time after 言えなかった is not counted when 言い直した is pressed either", "in pattern practice the time starts after the pattern card".
- "the question and the place of the answer on one card": the order of the card's children starts with `reveal-now`.

(A prototype was made on main after spec 122: lint, the type check and `npx jest` pass, 764 tests against 759 on main.)

## Decisions for a human

- **0.5 s is provisional**: the value comes from the review of the redesign; is it right on the phone? It is one constant, `FIRST_WORDS_PAUSE_MS`.
- **The first words of a phrase of its own**: `firstWordCount` gives up to three words (to the first comma) when the phrase does not follow a pattern, so 「Nice to meet you」 pauses before "you". Decision 009 leaves this to a spec; is the rule of spec 052 good enough here?
- **The button covers the card**: it lies under the card's other children, where they overlap it. On iOS, VoiceOver's touch exploration over the native sentence may still land on the button instead of the sentence; swiping reaches every element. Both this and whether the button changes the card's `gap` are checked on the simulator (human_check). Android (TalkBack) is not checked.
- **Left alignment of the answer only**: the native sentence above stays centred. Should it follow?
