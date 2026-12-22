---
id: 103
title: After 言えなかった the whole answer stays, with 聞く, until 言い直した or 次へ
status: done                 # draft / approved / done (only a human can set approved)
work_item: work-items/103-say-again.md
irreversible: []
issues: [389, 337]
human_check: [the owner presses 言えなかった in practice on a phone, reads the answer, presses 聞く, says it once more and presses 言い直した; and in another card presses 次へ without saying it]
---

## Purpose

#389 (R-32): today 言えなかった ends a phrase at once. The owner decided that the answer then stays, so the learner can hear it and say it once more, which turns a miss into one more output. It can be skipped (on a train), whether it was said is not recorded, and 聞く reads only when pressed ([decision 005](../docs/decisions/005-read-aloud.md)). This also closes #337: in ひと言目 mode the whole answer after the mark goes after 1.5 s, too soon to press 聞く.

## Scope

- In scope: `src/Practice.tsx`, `src/Practice.test.tsx`, `src/App.test.tsx`, `e2e/attempts.yaml`
- Out of scope: every other file. 3秒で言える？ (`src/Challenge.tsx`), 続きを言う and 場面で言う save nothing and do not change

## The change

The change is exactly what `work-items/103-say-again.patch` makes: apply it with `git apply work-items/103-say-again.patch` and change nothing else. In words:

1. **`src/Practice.tsx`** (the practice of 練習する, of 型の練習 and of ひと言目 mode): when the save of 言えなかった succeeds, practice does not go on. A state `missed` keeps the whole answer shown (in pattern practice, with its pattern words in their colour), shows 聞く (also in ひと言目 mode), and in the place of 言えなかった / 言えた shows two buttons of the same size in one row: 「次へ」 (secondary, left) and 「言い直した」 (primary, right). Nothing goes on by itself.
2. **言い直した and 次へ** do the same: stop any reading and go on as 言えなかった did before (the missed phrase goes back to the end of the queue, at most 3 showings). They save nothing and change no interval; a second press in the same showing does nothing.
3. **What is saved does not change**: one `ng` when 言えなかった is pressed. 言えた goes on as before (at once; in ひと言目 mode after the whole answer shows for 1.5 s). A failed save of 言えなかった keeps today's 記録できませんでした / もう一度 / 次へ; its 次へ goes on at once, and もう一度 that saves leads to the state of change 1.
4. **Tests**: the new describe "after 言えなかった" in `src/Practice.test.tsx` (10 tests), and existing tests press 次へ after 言えなかった (below).
5. **`e2e/attempts.yaml`**: one `tapOn: '次へ'` (with a comment line) after the `tapOn: '言えなかった'`.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/103-say-again.patch` succeeds on the branch |
| AC-2 | The answer stays with 聞く, 次へ and 言い直した, and nothing goes on by itself | `src/Practice.test.tsx` › "after 言えなかった" › "the whole answer stays with 聞く, 言い直した and 次へ, and nothing goes on by itself" passes |
| AC-3 | 聞く reads only when pressed | "after 言えなかった" › "聞く speaks the answer only when pressed" passes |
| AC-4 | Both buttons go on, with nothing more saved | "after 言えなかった" › "言い直した goes on to the next phrase, and the missed one comes back, with nothing more saved" and "次へ goes on to the next phrase, and the missed one comes back, with nothing more saved" pass |
| AC-5 | ひと言目 mode keeps the answer past 1.5 s (#337) | "after 言えなかった" › "in first-words mode the whole answer stays past 1500 ms, with 聞く" passes |
| AC-6 | The tests catch practice going on at once after 言えなかった | In the working tree, change `if (r === 'ng') setMissed(true);` in `src/Practice.tsx` to `if (r === 'ng') advance(r);` and run `npx jest src/Practice.test.tsx -t "after 言えなかった"`; record in `.koba/evidence/103/` the Jest output, which must show "the whole answer stays with 聞く, 言い直した and 次へ, and nothing goes on by itself" failing; revert |
| AC-7 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the four files in Scope, `specs/103-say-again.md`, `work-items/103-say-again.md`, `work-items/103-say-again.patch`, and files under `.koba/evidence/103/` |
| AC-8 | The checks pass, with 10 more tests | `.koba/verify.sh` passes; the `Tests:` line of `npx jest` shows the total on `git merge-base origin/main HEAD` plus 10 |

New tests, all in `src/Practice.test.tsx` › "after 言えなかった": "the whole answer stays with 聞く, 言い直した and 次へ, and nothing goes on by itself"; "次へ is secondary on the left, 言い直した primary on the right, in the place of the marks"; "聞く speaks the answer only when pressed"; "%s goes on to the next phrase, and the missed one comes back, with nothing more saved" (a `test.each` over 言い直した and 次へ, two tests); "the end screen counts the one saved 言えなかった"; "言えた still goes on at once"; "a failed save of 言えなかった: 次へ goes on at once; もう一度 saves, then the answer stays"; "in first-words mode the whole answer stays past 1500 ms, with 聞く"; "in pattern practice the answer stays with its pattern words, then the next phrase of the pattern".

Existing tests that change (each only presses 次へ after 言えなかった; nothing they expect changes, except where named):

- `src/Practice.test.tsx`: the helper `markAndSave` presses 次へ after 言えなかった, so these tests go through it: "a phrase is asked at most 3 times"; "practice ends when the queue is empty"; "shows how many phrases are left"; "every text on the end screen with no leaf"; "a phrase of a pattern that comes back"; "the end screen lists what was practised" › "with no leaf grown, the heading counts the phrases and every phrase is listed once, first shown first", "the count is by the last mark of each phrase in this practice", "a leaf that grew is under 今日、言えた, the others under 練習したフレーズ, and no phrase twice", "pattern practice ends with the same list", "the list follows the order first shown, not the order finished", "the look of the end screen with the list".
- `src/Practice.test.tsx`, with a press of 次へ in the body: "trying again saves the same result and goes on"; "a phrase that could not be said comes back at the end"; "every showing starts with no hint"; "もう一度 is not a showing"; "every showing starts on the card with nothing shown"; "first-words mode" › "a phrase missed comes back and is judged on its first words again" (it expected the next phrase 1500 ms after 言えなかった; now the whole answer is still there after 1500 ms and 次へ goes on).
- `src/App.test.tsx`, with a press of 次へ after 言えなかった: "the end of practice lists the leaves that turned"; "what was missed comes first next time"; "the end of practice with no leaf turned"; "a phrase that could not be said stays pale" (its comment is reworded); "the system back on Android" › "back at the end of practice shows the list"; "復習する practises the もうちょい phrases"; "the leaf criteria and the rules sheet" › "the order line follows the selection of 練習する".

(A prototype on origin/main ceed0eb was made before writing this spec: with the patch, `npx tsc --noEmit` and `npx oxlint --deny-warnings src` print no error and `npx jest` passes 668 tests, 658 on origin/main plus 10. On the iOS simulator, 言えなかった left the answer with 聞く, 次へ and 言い直した, and 言い直した went on to the next card. The patch also applies on top of the branch of spec 102.)

## Decisions for a human

- **Where it applies:** only `Practice.tsx` (練習する, 型の練習, ひと言目 mode), the screens that save 言えた / 言えなかった. 3秒で言える？, 続きを言う and 場面で言う save nothing and keep going on at once.
- **言い直した and 次へ do the same thing,** since whether it was said is not recorded (owner's decision on #389). 言い直した is the primary button, 次へ the secondary one.
- **After 言えた nothing changes:** in ひと言目 mode the whole answer still goes after 1.5 s. #337 is closed by the case it was about, the answer after a miss; keeping the answer after 言えた too would be a separate decision.
- **No hint text** such as 「もう一度声に出そう」 is added; the button 言い直した says what to do.
- **`e2e/` is outside the gate;** the one line in `e2e/attempts.yaml` keeps the flow going. Running it is the owner's choice.
