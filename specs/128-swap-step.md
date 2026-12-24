---
id: 128
title: 替えて言う (R-27) becomes a step of the ladder — after the two sentences of the pattern, its three swaps, marked like a sentence and not recorded
status: done                    # draft / approved / done (only a human can set approved)
work_item: work-items/128-swap-step.md
irreversible: []
issues: []
human_check: [on the simulator with the chunk set on, the owner presses 練習する and checks that after the two sentences of today's pattern come three cards with the 型 chip and the small label 「替えて言う・主語」「替えて言う・時制」「替えて言う・〜の部分」, each shown like a sentence (Japanese, 答えを見る, 言えた / 言えなかった), that 「今日 N / M」 does not move on them, and that today's share follows; a tapped daily notification shows the same three after its two sentences; the ▶ of 今日のひとこと目 shows none; the owner also says whether three cards are too long (the operator attaches screenshots of a swap card before and after 答えを見る in a comment on the pull request)]
---

## Purpose

Decision 011 (ladder), the first part of the third step of its order: the ladder of today's pattern is 声に出す → 文で言う×2 → 替えて言う×3 → 続きを言う → 場面で言う (item 1), and 替えて言う (R-27) comes into it with three cards a pattern (item 4). Spec 126 wrote the data; this spec shows it as the step after the two sentences. 続きを言う and 場面で言う as steps, and the way a missed step comes back with a hint, are later specs.

## Before this spec

**Specs 123, 124, 125, 126 and 127 must be done (merged into main) first.** The patch is made on main 0daa3cb with the patches of specs 123, 124, 125, 127 and 126 applied in that order; it reads `CHUNK_SWAPS` (spec 126), adds to the ladder of specs 124 and 125, and its new style uses `PILL` (spec 127). On a main without them it does not apply.

## Scope

- In scope: `src/swapCards.ts` (new), `src/swapCards.test.ts` (new), `src/Practice.tsx`, `src/App.tsx`, `src/Practice.test.tsx`, `src/App.test.tsx`
- Out of scope: every other file. `CHUNK_SWAPS` (`src/phraseSets/chunkSwaps.ts`), the storage, the study time (`src/studyTime.ts`), today's amount (`src/practiceSelection.ts`), home and the settings stay as they are

## The change

The change is exactly what `work-items/128-swap-step.patch` makes: apply it with `git apply work-items/128-swap-step.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **`src/swapCards.ts`** (new): `SWAP_CARDS = 3`, the number of cards a pattern (the owner may make it 2, #520); `SWAP_LABELS` (主語, 時制, 〜の部分); `swapCardsOf(chunkId, count)`, the first `count` swaps of the chunk in `CHUNK_SWAPS` as phrases that are shown and never stored (their ids start with `swap:`). A chunk not in `CHUNK_SWAPS` (a pattern of one's own) has none.
2. **`src/Practice.tsx`, `swapCards`**: a new prop (default 0). Above 0, the sentences of each pattern are followed by that many cards of 替えて言う, before the next pattern or the phrases. A card is shown like a sentence (the Japanese, the bar, 答えを見る, 言えた / 言えなかった, 聞く) with the 型 chip and a small label 「替えて言う・主語」 and so on (testID `swap-label`, a pill of `sticker1` with no line, spec 127). Its mark calls no `onMark`: nothing is saved, so it is not in the end screen's list, in 「今日 N / M」, in the calendar or in the study time. 言えなかった keeps the answer with 次へ and 言い直した, and the card comes back at the end like a sentence (at most 3 showings, spec 006). The words of the pattern are coloured only where the swap still follows the pattern, as for any sentence (`patternWords`).
3. **`src/App.tsx`**: a ladder (練習する, the notice, もう少し練習する) gives `swapCards={SWAP_CARDS}`; other practices (the ▶ of 今日のひとこと目, pattern practice, a scene) give none. The ten sentences of a press (`PRACTICE_SIZE`) are unchanged: the swaps are not among them.
4. **Tests**: see the lists below.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/128-swap-step.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/128-swap-step.patch` |
| AC-2 | `SWAP_CARDS` is 3, and the swaps of a chunk come as phrases never stored, none for a pattern not in the chunk set | `npx jest src/swapCards.test.ts -t "spec 128"` exits 0 with 1 test passed; record its `Tests:` line in `.koba/evidence/128/ac2.txt` |
| AC-3 | `Practice` shows the swaps after the sentences of a pattern with their labels, does not record them, brings a missed one back, shows 2 when given 2, skips a pattern with no swaps, and shows none without `swapCards` | `npx jest src/Practice.test.tsx -t "spec 128"` exits 0 with 4 tests passed; record its `Tests:` line in `.koba/evidence/128/ac3.txt` |
| AC-4 | 練習する and a tapped notification show the swaps of the pattern after its two sentences; they save nothing, leave 「今日 N / M」 as it is, and the press is still ten sentences; the ▶ of 今日のひとこと目 shows none | `npx jest src/App.test.tsx -t "spec 128"` exits 0 with 3 tests passed; record its `Tests:` line in `.koba/evidence/128/ac4.txt` |
| AC-5 | The new tests fail without the change | Save copies with `command cp -f src/App.tsx "$TMPDIR/App.tsx"` and `command cp -f src/Practice.tsx "$TMPDIR/Practice.tsx"`, set `B="$(git merge-base origin/main HEAD)"` and run `git show "$B":src/App.tsx > src/App.tsx` and `git show "$B":src/Practice.tsx > src/Practice.tsx` (`src/swapCards.ts` stays), then `npx jest -t "spec 128"` (the eight tests whose names end in "(spec 128)"); record the output in `.koba/evidence/128/ac5.txt`; it must show 5 tests failed and 3 passed (the test of AC-2, "without swapCards the sentences of a pattern are all, as before" and "the practice of today's pattern alone shows no swaps", which guard what must not change). Then put the copies back with `command cp -f` from `$TMPDIR`; `git diff "$(git merge-base origin/main HEAD)" -- src \| git patch-id --stable` must print the id of AC-1 again |
| AC-6 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/128-swap-step.md`, `work-items/128-swap-step.md`, `work-items/128-swap-step.patch`, and files under `.koba/evidence/128/` |
| AC-7 | The checks pass, and no test is removed | `.koba/verify.sh` passes, and its `Tests:` line counts 8 tests more than the same run on `origin/main` (785 on main 0daa3cb with specs 123 to 127 applied when this draft was written: 8 added, none removed) |

New tests (8):

- `src/swapCards.test.ts` (new): "SWAP_CARDS is 3; swapCardsOf gives the first swaps of a chunk as phrases never stored, and none for a pattern not in the chunk set (spec 128)".
- `src/Practice.test.tsx`, in the group "swapCards: 替えて言う after the sentences of a pattern (spec 128)": "the sentences of a pattern are followed by its three swaps, each labelled with what it changes, then the phrases (spec 128)"; "a card of 替えて言う is not recorded, not in the end list, and a missed one comes back once more at the end (spec 128)"; "swapCards 2 shows the subject and the tense only, and a pattern with no swaps skips the step (spec 128)"; "without swapCards the sentences of a pattern are all, as before (spec 128)".
- `src/App.test.tsx`, in the group "替えて言う after the sentences of the pattern (spec 128)": "練習する shows the SWAP_CARDS swaps of today's pattern after its two sentences; they are not saved, do not move 今日 N / M, and are not among the ten (spec 128)"; "a tapped notification shows the swaps of its chunk after its two sentences, with no pattern card (spec 128)"; "the practice of today's pattern alone shows no swaps (spec 128)".

Changed in place, same name, in `src/App.test.tsx` (2): "練習する shows the card of today's pattern, its sentences, then today's share: PRACTICE_SIZE sentences in all (spec 124)" and "もう少し練習する climbs the next pattern, then today's share goes on (spec 125)" pass the cards of 替えて言う (a new helper `passSwaps`, which marks 言えた while a `swap-label` is shown) before each sentence they count. No other assertion is dropped.

(A prototype was made on main 0daa3cb with the patches of specs 123, 124, 125, 127 and 126 applied: lint, the type check and `npx jest` pass, 793 tests against 785; without the change to `src/App.tsx` and `src/Practice.tsx`, 5 of the 8 "(spec 128)" tests fail.)

## Decisions for a human

- **The swaps are not counted.** They are not among the ten sentences of a press (decision 011, item 2 counts 「日本語から言う文」 only), they do not move 「今日 N / M」, and they are not saved, so the spaced repetition, the calendar, the end screen's list and the study time (R-31) do not see them (the mock does the same). The other way is to save them as tries of a phrase of their own; that would need a stored phrase for each swap (a change of the data). Should the time spent on them count in the study time later, without saving a try?
- **The notice shows them too.** Decision 011, item 5 skips the pattern card only; the swaps come after the notice's two sentences as in 練習する. The other way is to skip them from the notice as well.
- **A card is shown like a sentence**: the Japanese of the swap, then the answer. The mock showed the sentence just said with the part to change underlined and a cue `I'm → She's`; this spec does not, because the data of spec 126 has no cue (only `kind` and `base`) and the owner left the way of highlighting to the screen's spec (#520). The label says what changes (主語, 時制, 〜の部分).
- **The words of the pattern** are coloured where the swap still follows the pattern (most 〜 part swaps) and not where it changes the fixed part (60 of 64 subject and tense swaps), as for any sentence. The owner said the highlight is decided by a later screen spec (#520); this keeps what `Practice` already does.
- **Three cards, or two.** `SWAP_CARDS = 3` (decision 011); the data keeps three and setting it to 2 shows the subject and the tense (#520). A setting for it (the mock's 「替えて言うの枚数」) is not added.
- **A missed swap comes back as it was** (the same card, at the end, at most 3 showings). The mock brings it back with a hint; the way a missed step comes back is a later spec (decision 011, Order 3).
- **A pattern of one's own** (not in `CHUNK_SWAPS`) skips the step. A phrase of a chunk that the user edited still gets the swaps of its chunk, which are built on the chunk set's own sentences.
