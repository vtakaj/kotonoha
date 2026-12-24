---
id: 131
title: The way a missed step of the ladder comes back — a missed card of 替えて言う comes back with one hint, the sentence it is built on; the other steps come back (or not) as before
status: done                    # draft / approved / done (only a human can set approved)
work_item: work-items/131-missed-step-return.md
irreversible: []
issues: []
human_check: [on the simulator with the chunk set on, the owner presses 練習する, marks 言えなかった on the first card of 替えて言う (after 答えを見る) and presses 次へ, then goes through the ladder and today's share; after the ten sentences the same card comes back with its label and the 型 chip, and above the Japanese a flat box 「もとの文」 with the English sentence of the pattern it is built on (no line), while the answer still waits for 答えを見る; missed again it comes back once more with the box, then no more; a missed sentence of the pattern or of today's share comes back as it was, with no box; 続きを言う and 場面で言う do not come back; 「今日 N / M」 does not move on the swap; the owner also says whether the box gives too much away, and whether 場面で言う should come back too (the operator attaches screenshots of the swap card on its first showing and on its return, before and after 答えを見る, in a comment on the pull request)]
---

## Purpose

Decision 011 (ladder), the last part of the third step of its order: 「言えなかった段の戻り方」. Its table of other proposals says the useful part of fade, 「言えなかった文を手がかりを1つ足して戻す」, is already in ladder. In the owner's ladder mock (`design/redesign2/ladder/`, README and screen 14) a missed sentence comes back in the same form, a missed card of 替えて言う comes back with one hint added, and the hint is never the first words of the answer (decision 009, #201). Spec 128 shows the swap card already with its Japanese sentence, so the hint the mock adds there is in place from the start; this spec adds the other part of the mock's swap card, the sentence it is built on, to the card when it comes back.

## Before this spec

**Specs 123, 124, 125, 127, 126, 128, 129 and 130 must be done (merged into main) first.** The patch is made on main 0daa3cb with the patches of specs 123, 124, 125, 127, 126, 128, 129 and 130 applied in that order; it adds to the swap cards of spec 128 (`src/swapCards.ts`, the queue and the card of `src/Practice.tsx`), reads the data of spec 126 (`base` of `CHUNK_SWAPS`), uses `RADIUS` of spec 127, and adds tests next to those of specs 128 to 130 (helpers `passTo`, `expectChip`, `passTalks`, `PATTERN_CARD_TEXT`). On a main without them it does not apply.

## Scope

- In scope: `src/swapCards.ts`, `src/swapCards.test.ts`, `src/Practice.tsx`, `src/Practice.test.tsx`, `src/App.test.tsx`
- Out of scope: every other file. `src/App.tsx` (what each practice is given), `CHUNK_SWAPS` and `CHUNK_SET` (no new data), `src/talkSteps.ts`, the storage, the study time (`src/studyTime.ts`), today's amount (`src/practiceSelection.ts`), pattern practice, a scene, 3秒で言える？, the screens of 続きを言う and 場面で言う, home, the settings and `docs/requirements*.md` stay as they are. No new dependency

## The change

The change is exactly what `work-items/131-missed-step-return.patch` makes: apply it with `git apply work-items/131-missed-step-return.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **`src/swapCards.ts`**: a `SwapCard` also has `base`, the English of the chunk set's sentence the swap is built on (`CHUNK_SET` phrase number `base` of `CHUNK_SWAPS`), the sentence said just before the swaps.
2. **`src/Practice.tsx`**: a card of 替えて言う keeps its `base` in the queue. When it is shown again after 言えなかった (its second or third showing; at most 3, spec 006, as before), a box (testID `swap-hint`) under its label shows 「もとの文」 (soft 14) and the sentence (heavy 18): flat (`palette.flat`), `RADIUS`, no line (spec 127). The first showing has no box. Everything else is as in spec 128: the Japanese, the 型 chip, the label, the bar, 答えを見る, the answer that flows after its first words, 聞く, 次へ / 言い直した after a miss (R-32), and no `onMark`.
3. **What does not change**: a missed sentence (the two of the pattern, today's share, any other practice) comes back as it was, at most 3 showings, and is recorded as before; 続きを言う and 場面で言う do not come back (spec 129); nothing new is recorded or counted (「今日 N / M」, the ten sentences of a press, the end list, the calendar, the study time).
4. **Tests**: see the lists below.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/131-missed-step-return.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/131-missed-step-return.patch` (`885b556286f9e743a257db4717bb2f65742693ac` when this draft was written) |
| AC-2 | Each swap card carries the sentence it is built on; it is never the answer, and starts like the answer only with words the 型 chip shows, the one exception being the 〜 part swap of the pattern that starts with ~ | `npx jest src/swapCards.test.ts -t "spec 131"` exits 0 with 1 test passed; record its `Tests:` line in `.koba/evidence/131/ac2.txt` |
| AC-3 | `Practice` shows no hint on the first showing of a swap card, shows 「もとの文」 and the sentence (flat, `RADIUS`, no line) when a missed one comes back, with the answer still waiting, as long as it comes back (at most 3 showings), records nothing for it; a missed sentence comes back as it was, with no hint | `npx jest src/Practice.test.tsx -t "spec 131"` exits 0 with 2 tests passed; record its `Tests:` line in `.koba/evidence/131/ac3.txt` |
| AC-4 | In 練習する, a missed swap of today's pattern comes back after today's share with the sentence of the pattern it is built on; it is not saved, and the press is still ten sentences | `npx jest src/App.test.tsx -t "spec 131"` exits 0 with 1 test passed; record its `Tests:` line in `.koba/evidence/131/ac4.txt` |
| AC-5 | The new tests fail without the change | Save copies with `command cp -f src/Practice.tsx "$TMPDIR/Practice.tsx"` and `command cp -f src/swapCards.ts "$TMPDIR/swapCards.ts"`, set `B="$(git merge-base origin/main HEAD)"` and run `git show "$B":src/Practice.tsx > src/Practice.tsx` and `git show "$B":src/swapCards.ts > src/swapCards.ts`, then `npx jest -t "spec 131"` (the four tests whose names end in "(spec 131)"); record the output in `.koba/evidence/131/ac5.txt`; it must show 3 tests failed and 1 passed ("a missed sentence of the pattern or of the phrases comes back as it was, with no hint", which guards what must not change). Then put the copies back with `command cp -f` from `$TMPDIR`; `git diff "$(git merge-base origin/main HEAD)" -- src \| git patch-id --stable` must print the id of AC-1 again |
| AC-6 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/131-missed-step-return.md`, `work-items/131-missed-step-return.md`, `work-items/131-missed-step-return.patch`, and files under `.koba/evidence/131/` |
| AC-7 | The checks pass, and no test is removed | `.koba/verify.sh` passes, and its `Tests:` line counts 4 tests more than the same run on `origin/main` (809 on main 0daa3cb with specs 123 to 130 applied when this draft was written: 4 added, none removed, renamed or changed) |

New tests (4):

- `src/swapCards.test.ts`: "each swap card carries the sentence it is built on; it is not the answer, and starts like it only with words the 型 chip shows (spec 131)".
- `src/Practice.test.tsx`, in the group "a missed card of 替えて言う comes back with one hint (spec 131)": "a missed card of 替えて言う comes back at the end with the sentence it is built on, as long as it comes back; nothing is recorded (spec 131)"; "a missed sentence of the pattern or of the phrases comes back as it was, with no hint (spec 131)".
- `src/App.test.tsx`, in the group "a missed step of the ladder comes back with one hint (spec 131)": "練習する: a missed swap of today's pattern comes back after today's share with the sentence it is built on; it is not saved and the press is still ten sentences (spec 131)".

No existing test is changed: the test of spec 128 that brings a missed swap back ("a card of 替えて言う is not recorded, not in the end list, and a missed one comes back once more at the end (spec 128)") still checks the Japanese and the label of the card that comes back, and the test of spec 129 that keeps 続きを言う and 場面で言う from coming back is unchanged.

(A prototype was made on main 0daa3cb with the patches of specs 123, 124, 125, 127, 126, 128, 129 and 130 applied: lint, the type check and `npx jest` pass, 813 tests against 809; without the change to `src/Practice.tsx` and `src/swapCards.ts`, 3 of the 4 "(spec 131)" tests fail. The screen was not looked at on a simulator.)

## Decisions for a human

- **The hint of a missed swap is the sentence it is built on** (「もとの文」, the English sentence of the pattern said just before the swaps). In the mock the swap card showed that sentence (with a cue `I'm → She's`) and a missed one came back with the Japanese added; spec 128 shows the Japanese from the start, so this spec adds the sentence on the way back, and the card on its return has both, as the mock's return did. It does not hand over the first words of the answer: a subject or tense swap starts otherwise (`We're` / `I was` against `I'm`), and a 〜 part swap starts with the pattern, which the 型 chip on the card already shows (decision 009, item 4: in pattern practice the pattern is shown first). The test of AC-2 checks this over the data; the one exception is `turned-out-to-be` (a pattern that starts with ~, decision 009 item 8), whose 〜 part swap keeps the subject 「The bug」 of its sentence. Other hints were weighed: the cue `I'm → She's` hands over the first word of the answer (#201), so no; the Japanese of the sentence it is built on gives no English and helps little; the name of the part changed is already on the label.
- **A missed sentence (the two of the pattern and today's share) comes back as it was.** The mock does the same (its README, answer 3): the Japanese sentence is the form with the most hints already, and the only hint left to add would be its first words, against #201 and decision 009. The other way is to add the meaning of the pattern (its gloss) to a sentence of the pattern on its return, which gives no English.
- **続きを言う and 場面で言う still do not come back** (as spec 129, the smaller change). The mock brings a missed 場面で言う back once in the form of 続きを言う (the English opening of the pattern); that opening is the first words themselves (decision 009, item 3: `I'm about to`), so it hands them over before the learner says them, and in the ladder 続きを言う with the same opening was shown just before. If the owner wants 場面で言う to come back, a hint that keeps decision 009 is the scene's question again with the meaning of the pattern (its gloss) added; that would change the name of a test of spec 129 ("... does not come back"), so it is left for the owner.
- **The hint stays on every showing after the first** (the second and the third), and the card still comes back at most 3 times (spec 006), as in the mock. It is not recorded or counted, as in spec 128.
- **The words of the box.** 「もとの文」 is new on the screen (the mock had no label for the sentence); the box is flat with no line, as a thing only shown (spec 127). The pattern words in it are not coloured.
- **The sentence comes from the chunk set**, as the swaps are built on it (spec 128): when the user edited a phrase of the chunk, the box shows the chunk set's sentence, not the edited one.
