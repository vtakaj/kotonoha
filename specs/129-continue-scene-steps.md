---
id: 129
title: 続きを言う and 場面で言う become the last steps of the ladder — after the swaps of the pattern, one opening and one question of it, not recorded
status: done                    # draft / approved / done (only a human can set approved)
work_item: work-items/129-continue-scene-steps.md
irreversible: []
issues: []
human_check: [on the simulator with the chunk set on, the owner presses 練習する and checks that after the two sentences and the three swaps of today's pattern come a step with the small label 「続きを言う」 (自分の言葉で続けよう and the English opening of the pattern, 例を見る, 言えた / 言えなかった, no timer and no 答えを見る), then a step with the label 「場面で言う」 (the scene's English label and its question), that 「今日 N / M」 does not move on them, and that today's share follows; a tapped daily notification shows the same two after its swaps; the ▶ of 今日のひとこと目 shows none; the 続きを言う and 場面で言う tiles of home still open their own screens; the owner also says whether the ladder is now too long (the operator attaches screenshots of both steps, before and after 例を見る, in a comment on the pull request)]
---

## Purpose

Decision 011 (ladder), the second part of the third step of its order: the ladder of today's pattern is 声に出す → 文で言う×2 → 替えて言う×3 → 続きを言う → 場面で言う (item 1). Spec 128 brought 替えて言う in; this spec adds the last two steps, one opening of 続きを言う (spec 099) and one question of 場面で言う (spec 101) for the pattern climbed, from the data their own screens use. The way a missed step comes back with a hint is a later spec.

## Before this spec

**Specs 123, 124, 125, 126, 127 and 128 must be done (merged into main) first.** The patch is made on main 0daa3cb with the patches of specs 123, 124, 125, 127, 126 and 128 applied in that order; it adds to the queue of spec 128 (after the swaps), to the ladder of specs 124 and 125, reuses the label style of spec 128, and changes the helper `passSwaps` of spec 128's tests. On a main without them it does not apply.

## Scope

- In scope: `src/talkSteps.ts` (new), `src/talkSteps.test.ts` (new), `src/Practice.tsx`, `src/App.tsx`, `src/Practice.test.tsx`, `src/App.test.tsx`
- Out of scope: every other file. The screens of 続きを言う and 場面で言う (`src/ContinueIt.tsx`, `src/SceneSay.tsx`) and their entrances on home stay as they are (decision 011, item 7). `CHUNK_SET`, `SCENE_QUESTIONS`, `selectContinue`, `selectSceneSay`, the storage, the study time (`src/studyTime.ts`), today's amount (`src/practiceSelection.ts`), home and the settings stay as they are

## The change

The change is exactly what `work-items/129-continue-scene-steps.patch` makes: apply it with `git apply work-items/129-continue-scene-steps.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **`src/talkSteps.ts`** (new): `continueStepOf(chunkId)`, the opening of the chunk as 続きを言う gives it (`firstOf` of its pattern, its two sentences as the examples), none for a pattern that starts with ~ or one not in `CHUNK_SET`; `sceneStepOf(chunkId)`, the first question of `SCENE_QUESTIONS` that lists the chunk, with the chunk's own two sentences as the examples (as 場面で言う gives them when this chunk is the only one on), none when no question lists it (for example `havent-yet`) or the chunk is not in `CHUNK_SET`.
2. **`src/Practice.tsx`, `talkSteps`**: a new prop (default false). Given, the swaps of each pattern (or its sentences, when there are none) are followed by a step of 続きを言う and a step of 場面で言う for it, before the next pattern or the phrases; a step the data has none for is skipped. A step shows the top as before, a small label 「続きを言う」 or 「場面で言う」 (testID `talk-label`, the pill of spec 128), then, as on the screens of specs 099 and 101, 自分の言葉で続けよう and the opening (in the colour of the pattern, as the mock has it), or the scene's English label and the question; 例を見る shows the examples. There is no timer and no 答えを見る: 言えた and 言えなかった can be pressed at once. 言えなかった shows the examples with 次へ and 言い直した (as a missed sentence keeps its answer, #389); both go on. The steps call no `onMark`: nothing is saved, so they are not in the end screen's list, in 「今日 N / M」, in the calendar or in the study time, and a missed step does not come back.
3. **`src/App.tsx`**: a ladder (練習する, the notice, もう少し練習する) gives `talkSteps`; other practices (the ▶ of 今日のひとこと目, pattern practice, a scene) do not. The ten sentences of a press (`PRACTICE_SIZE`) are unchanged.
4. **Tests**: see the lists below.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/129-continue-scene-steps.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/129-continue-scene-steps.patch` (`19a47bbec5b71d925a051f4bd9570b93ae7d466a` when this draft was written) |
| AC-2 | The opening and the question of a chunk come from the data of 続きを言う and 場面で言う, none where the data has none | `npx jest src/talkSteps.test.ts -t "spec 129"` exits 0 with 1 test passed; record its `Tests:` line in `.koba/evidence/129/ac2.txt` |
| AC-3 | `Practice` shows the opening and then the question after the swaps of a pattern, with no timer and with 例を見る, does not record them, shows the examples on a miss and does not bring it back, skips a step with no data, and shows none without `talkSteps` | `npx jest src/Practice.test.tsx -t "spec 129"` exits 0 with 4 tests passed; record its `Tests:` line in `.koba/evidence/129/ac3.txt` |
| AC-4 | 練習する and a tapped notification show the two steps of the pattern after its swaps; they save nothing, leave 「今日 N / M」 as it is, and the press is still ten sentences; the ▶ of 今日のひとこと目 shows none | `npx jest src/App.test.tsx -t "spec 129"` exits 0 with 3 tests passed; record its `Tests:` line in `.koba/evidence/129/ac4.txt` |
| AC-5 | The new tests fail without the change | Save copies with `command cp -f src/App.tsx "$TMPDIR/App.tsx"` and `command cp -f src/Practice.tsx "$TMPDIR/Practice.tsx"`, set `B="$(git merge-base origin/main HEAD)"` and run `git show "$B":src/App.tsx > src/App.tsx` and `git show "$B":src/Practice.tsx > src/Practice.tsx` (`src/talkSteps.ts` stays), then `npx jest -t "spec 129"` (the eight tests whose names end in "(spec 129)"); record the output in `.koba/evidence/129/ac5.txt`; it must show 5 tests failed and 3 passed (the test of AC-2, "without talkSteps the swaps are followed by the phrases, as before" and "the practice of today's pattern alone shows no step of 続きを言う or 場面で言う", which guard what must not change). Then put the copies back with `command cp -f` from `$TMPDIR`; `git diff "$(git merge-base origin/main HEAD)" -- src \| git patch-id --stable` must print the id of AC-1 again |
| AC-6 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/129-continue-scene-steps.md`, `work-items/129-continue-scene-steps.md`, `work-items/129-continue-scene-steps.patch`, and files under `.koba/evidence/129/` |
| AC-7 | The checks pass, and no test is removed | `.koba/verify.sh` passes, and its `Tests:` line counts 8 tests more than the same run on `origin/main` (793 on main 0daa3cb with specs 123 to 128 applied when this draft was written: 8 added, none removed) |

New tests (8):

- `src/talkSteps.test.ts` (new): "continueStepOf gives the opening of 続きを言う and sceneStepOf the first question of the chunk, each with its own sentences; none where the data has none (spec 129)".
- `src/Practice.test.tsx`, in the group "talkSteps: 続きを言う and 場面で言う after the swaps of a pattern (spec 129)": "the swaps of a pattern are followed by its opening of 続きを言う, then its question of 場面で言う, then the phrases (spec 129)"; "a step of 続きを言う or 場面で言う is not recorded, not in the end list, and a missed one shows the examples and does not come back (spec 129)"; "a pattern with no data skips a step, the label is a pill with no line, and the card has none (spec 129)"; "without talkSteps the swaps are followed by the phrases, as before (spec 129)".
- `src/App.test.tsx`, in the group "続きを言う and 場面で言う after 替えて言う (spec 129)": "練習する shows the opening of 続きを言う and the question of 場面で言う of today's pattern after its swaps; they are not saved, do not move 今日 N / M, and are not among the ten (spec 129)"; "a tapped notification shows the opening and the question of its chunk after its swaps (spec 129)"; "the practice of today's pattern alone shows no step of 続きを言う or 場面で言う (spec 129)".

Changed in place, same name, in `src/App.test.tsx`: the helper `passSwaps` (spec 128) also passes the steps of 続きを言う and 場面で言う after the last swap, with a new helper `passTalks` (marks 言えた while a `talk-label` is shown); so "練習する shows the card of today's pattern, its sentences, then today's share: PRACTICE_SIZE sentences in all (spec 124)" and "もう少し練習する climbs the next pattern, then today's share goes on (spec 125)" are unchanged in their bodies. "練習する shows the SWAP_CARDS swaps of today's pattern after its two sentences; they are not saved, do not move 今日 N / M, and are not among the ten (spec 128)" gets one line, `await passTalks();`, before today's share. No other assertion is dropped.

(A prototype was made on main 0daa3cb with the patches of specs 123, 124, 125, 127, 126 and 128 applied: lint, the type check and `npx jest` pass, 801 tests against 793; without the change to `src/App.tsx` and `src/Practice.tsx`, 5 of the 8 "(spec 129)" tests fail.)

## Decisions for a human

- **The steps are drawn inside the practice, not by opening the screens of 続きを言う and 場面で言う.** Those screens have their own 残り, end screen and ホームへ, and switching to them would end the practice; the step reuses their data and their words (自分の言葉で続けよう, 例を見る, the scene's label) and leaves the screens and their entrances as they are (decision 011, item 7). The other way is to take a card out of each screen into a shared part, which changes `ContinueIt.tsx` and `SceneSay.tsx`.
- **The steps are not counted.** They are not among the ten sentences of a press, they do not move 「今日 N / M」, and they are not saved, so the spaced repetition, the calendar, the end screen's list and the study time (R-31) do not see them (as spec 128, and as the screens of 続きを言う and 場面で言う keep nothing). Should the time spent on them count in the study time later, without saving a try?
- **The notice shows them too**, after its swaps, as in 練習する (decision 011, item 5 skips the pattern card only). The other way is to skip them from the notice.
- **Which question.** The opening is the one 続きを言う gives for the chunk. The question is the first of `SCENE_QUESTIONS` that lists the chunk, with the chunk's own two sentences as the examples, so the examples use the pattern just climbed. Of the 32 chunks, one is listed by no question and skips 場面で言う (`havent-yet`), and one pattern starts with ~ and skips 続きを言う (`turned-out-to-be`). Adding questions for them would be a change of the data.
- **A missed step does not come back.** 言えなかった shows the examples with 次へ and 言い直した (the mock does the same) and goes on. The mock brings a missed 場面で言う back as 続きを言う; the way a missed step comes back is a later spec (decision 011, Order 3).
- **The look.** The step has the small label of spec 128 (「続きを言う」「場面で言う」) and no 型 chip; the mock has no label, but a label tells it from the screens of their own and matches 替えて言う. 場面で言う shows the scene's English label without the disc of spec 101 (to keep the step small); the owner may want the disc.
- **A pattern of one's own** (not in `CHUNK_SET`) skips both steps.
