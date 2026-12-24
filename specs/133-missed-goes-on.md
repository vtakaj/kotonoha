---
id: 133
title: 言えなかった goes on at once — no 言い直した, no answer that stays; the missed phrase still comes back at the end
status: done                    # draft / approved / done (only a human can set approved)
work_item: work-items/133-missed-goes-on.md
irreversible: []
issues: [549]
human_check: [on the simulator with the chunk set on, the owner presses 練習する and marks 言えなかった on a sentence of today's pattern, on a card of 替えて言う, on 続きを言う and on 場面で言う; each time the next step comes at once, with no 次へ / 言い直した and no examples; the missed sentence and the missed swap (with 「もとの文」) come back after today's share; in ひと言目 mode 言えなかった shows the whole answer for 1.5 s with 聞く, then goes on; the owner also says whether the tempo is right and whether the examples of 続きを言う / 場面で言う are missed after a miss]
---

## Purpose

#549 (owner's decision, 2026-12-24): after 言えなかった, practice does not stay on the phrase with 次へ and 言い直した; it goes on to the next one at once. A missed phrase already comes back at the end of the round (at most 3 showings, spec 006; with one hint for a swap, spec 131), so there is already a second try, and with the ladder (specs 128, 129) stopping on every miss slows the round down. The 言い直した button and its screen go away. What is recorded, the intervals and the way a missed phrase comes back do not change.

This reverses what #389 decided (R-32, spec 103). **The wording of R-32 is changed in a requirements pull request that the owner merges**; this spec does not touch `docs/requirements*.md`. A proposed wording is under Decisions for a human.

## Before this spec

**Specs 123 to 132 must be done (merged into main) first.** The patch is made on main fb68b66 (specs 123 to 132 merged); it removes the state of spec 103 from `src/Practice.tsx` and changes tests of specs 103, 123, 128, 129 and 131. On a main without them it does not apply.

## Scope

- In scope: `src/Practice.tsx`, `src/Practice.test.tsx`, `src/App.test.tsx`
- Out of scope: every other file. The other practice screens (`src/Challenge.tsx` 3秒で言える？, the screens of 続きを言う and 場面で言う, scenes) have no 言い直した and do not change; the storage, the intervals (`src/practiceSelection.ts`), the study time (`src/studyTime.ts`), `src/App.tsx`, `e2e/` and `docs/` (also `docs/requirements*.md` and `docs/store-listing.ja.md`) stay as they are. No new dependency

## The change

The change is exactly what `work-items/133-missed-goes-on.patch` makes: apply it with `git apply work-items/133-missed-goes-on.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **`src/Practice.tsx`, a sentence and a card of 替えて言う** (練習する, 型の練習, ひと言目 mode): the state `missed` of spec 103 goes away. When the save of 言えなかった succeeds (for a swap: at once, nothing is saved, spec 128), practice goes on as after 言えた: at once, or in ひと言目 mode after the whole answer has shown for 1.5 s with 聞く (`WHOLE_ANSWER_MS`, as before #389). The missed phrase goes to the end of the queue as before (at most 3 showings); a missed swap comes back with 「もとの文」 (spec 131). The buttons 次へ / 言い直した after a miss are gone.
2. **`src/Practice.tsx`, a step of 続きを言う or 場面で言う** (spec 129): 言えなかった goes on at once, as 言えた does, and the step does not come back (as before). The examples are no longer shown after a miss; 例を見る before the mark is unchanged.
3. **What does not change**: one `ng` is saved for a missed sentence, one `ok` for 言えた; a failed save keeps 記録できませんでした / もう一度 / 次へ (that 次へ is not the one removed); もう一度 that saves goes on as in change 1; a double press saves once; the time of a card (R-31) runs from its showing to the mark; 「今日 N / M」, the end list, the calendar and the study time.
4. **Tests**: see the lists below.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/133-missed-goes-on.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src \| git patch-id --stable` prints the same id as `git patch-id --stable < work-items/133-missed-goes-on.patch` (`d2b36eb437dee19cfea4fa30715ba470f32cb2e5` when this spec was written) |
| AC-2 | In `Practice`, 言えなかった goes on at once on a sentence, a swap, 続きを言う and 場面で言う, with no 言い直した or 次へ; the missed phrase comes back; nothing more is saved; ひと言目 mode shows the whole answer for 1.5 s first | `npx jest src/Practice.test.tsx -t "spec 133"` exits 0 with 6 tests passed; record its `Tests:` line in `.koba/evidence/133/ac2.txt` |
| AC-3 | In 練習する, 言えなかった on every step of the ladder goes on at once, and only the sentences are saved, as missed | `npx jest src/App.test.tsx -t "spec 133"` exits 0 with 1 test passed; record its `Tests:` line in `.koba/evidence/133/ac3.txt` |
| AC-4 | The changed tests pass | `npx jest src/Practice.test.tsx src/App.test.tsx` exits 0; record its `Tests:` line in `.koba/evidence/133/ac4.txt` |
| AC-5 | The new tests fail without the change | `mkdir -p .bak/s133`, `command cp -f src/Practice.tsx .bak/s133/Practice.tsx.orig`, set `B="$(git merge-base origin/main HEAD)"` and run `git show "$B":src/Practice.tsx > src/Practice.tsx`, then `npx jest -t "spec 133"` (the seven tests whose names end in "(spec 133)"); record the output in `.koba/evidence/133/ac5.txt`; it must show 7 tests failed and none passed. Then put the copy back with `command cp -f .bak/s133/Practice.tsx.orig src/Practice.tsx` and `command rm -f .bak/s133/Practice.tsx.orig`; `git diff "$B" -- src \| git patch-id --stable` must print the id of AC-1 again; record that line in `ac5.txt` too |
| AC-6 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/133-missed-goes-on.md`, `work-items/133-missed-goes-on.md`, `work-items/133-missed-goes-on.patch`, and files under `.koba/evidence/133/` |
| AC-7 | The checks pass, with the count below | `.koba/verify.sh` passes, and its `Tests:` line counts 3 tests fewer than the same run on `origin/main` (817 on main fb68b66, 814 with the patch: 7 added, 10 removed) |

New tests (7):

- `src/Practice.test.tsx`, in the new group "言えなかった goes on at once (spec 133)":
  - "once 言えなかった is saved, the next phrase comes at once with a fresh wait, and the missed one comes back at the end; no 言い直した or 次へ (spec 133)"
  - "a double press of 言えなかった saves once and goes on once; three misses of a phrase are three 言えなかった, counted once at the end (spec 133)"
  - "a failed save of 言えなかった: もう一度 saves, then goes on at once (spec 133)"
  - "in first-words mode 言えなかった shows the whole answer for 1500 ms with 聞く, then goes on, as 言えた does (spec 133)"
  - "in pattern practice 言えなかった goes on to the next sentence of the pattern at once (spec 133)"
  - "a card of 替えて言う and a step of 続きを言う or 場面で言う: 言えなかった goes on at once, with no examples shown and no 言い直した (spec 133)"
- `src/App.test.tsx`, in the new group "言えなかった goes on at once (spec 133)": "練習する: 言えなかった on every step of the ladder goes on to the next step at once; the sentences are saved as missed, and no step shows 言い直した (spec 133)"

Removed existing tests (10, all in `src/Practice.test.tsx`; what they checked is the screen this spec takes away):

- "after 言えなかった" › "the whole answer stays with 聞く, 言い直した and 次へ, and nothing goes on by itself"
- "after 言えなかった" › "次へ is secondary on the left, 言い直した primary on the right, in the place of the marks"
- "after 言えなかった" › "聞く speaks the answer only when pressed"
- "after 言えなかった" › "言い直した goes on to the next phrase, and the missed one comes back, with nothing more saved" and "次へ goes on to the next phrase, and the missed one comes back, with nothing more saved" (the two of one `test.each`)
- "after 言えなかった" › "the end screen counts the one saved 言えなかった" (replaced by the second new test)
- "after 言えなかった" › "a failed save of 言えなかった: 次へ goes on at once; もう一度 saves, then the answer stays" (replaced by the third new test)
- "after 言えなかった" › "in first-words mode the whole answer stays past 1500 ms, with 聞く" (replaced by the fourth new test)
- "after 言えなかった" › "in pattern practice the answer stays with its pattern words, then the next phrase of the pattern" (replaced by the fifth new test)
- "the time of a card (R-31)" › "the time after 言えなかった is not counted when 言い直した is pressed either"

The two other tests of "after 言えなかった" stay unchanged ("言えた still goes on at once"; "a failed save of 言えなかった: 次へ goes to the next phrase at once, with no 言い直した step"); only the comment above the group changes.

Changed existing tests, with their body changed (12; two are renamed):

| File | Test | What changes |
|---|---|---|
| `src/Practice.test.tsx` | "trying again saves the same result and goes on" | no press of 次へ after the saved 言えなかった |
| `src/Practice.test.tsx` | "a phrase that could not be said comes back at the end" | no press of 次へ |
| `src/Practice.test.tsx` | "every showing starts with no hint" | no press of 次へ |
| `src/Practice.test.tsx` | "答えを見る is not a showing (spec 123)" | no press of 次へ |
| `src/Practice.test.tsx` | "every showing starts on the card with nothing shown" | no press of 次へ after the saved 言えなかった (the one after a failed save stays) |
| `src/Practice.test.tsx` | "first-words mode" › "a phrase missed comes back and is judged on its first words again" | the phrase comes back 1500 ms after 言えなかった (it waited for 次へ) |
| `src/Practice.test.tsx` | "the time of a card (R-31)" › "a phrase that comes back is a new card, with its own time; the time after 言えなかった is not counted" | **renamed** "a phrase that comes back is a new card, with its own time": no 20 s wait and no 次へ (there is no time after 言えなかった any more) |
| `src/Practice.test.tsx` | "a card of 替えて言う is not recorded, not in the end list, and a missed one comes back once more at the end (spec 128)" | after 言えなかった the next swap comes at once; no 言い直した |
| `src/Practice.test.tsx` | "a step of 続きを言う or 場面で言う is not recorded, not in the end list, and a missed one shows the examples and does not come back (spec 129)" | **renamed** "... and a missed one does not come back (spec 129)": 言えなかった goes on at once, no examples, no 言い直した / 次へ |
| `src/Practice.test.tsx` | "a missed card of 替えて言う comes back at the end with the sentence it is built on, as long as it comes back; nothing is recorded (spec 131)" | no press of 次へ / 言い直した; the check of no hint right after the first miss goes (the next card is in front) |
| `src/Practice.test.tsx` | "a missed sentence of the pattern or of the phrases comes back as it was, with no hint (spec 131)" | no press of 次へ |
| `src/App.test.tsx` | "練習する: a missed swap of today's pattern comes back after today's share with the sentence it is built on; it is not saved and the press is still ten sentences (spec 131)" | no press of 次へ |

Changed existing tests, with their body unchanged (12): the helper `markAndSave` of `src/Practice.test.tsx` no longer presses 次へ after 言えなかった, so these go through it: "a phrase is asked at most 3 times"; "practice ends when the queue is empty"; "shows how many phrases are left"; "every text on the end screen with no leaf"; "a phrase of a pattern that comes back"; "the end screen lists what was practised" › "the heading counts the phrases and every phrase is listed once, first shown first", "the count is by the last mark of each phrase in this practice", "a phrase said for the first time is listed with the others, and no phrase twice", "pattern practice ends with the same list", "the list follows the order first shown, not the order finished", "the look of the end screen with the list"; "today's amount on the end screen (R-33)" › "the end says 今日の分は終わり when the saved results leave none of the amount, right under the counts".

Changed existing tests in `src/App.test.tsx` (5, each only loses its press of 次へ after 言えなかった): "the end of practice lists every phrase once, with no 今日、言えた"; "what was missed comes first next time"; "the end of practice with nothing said"; "a phrase that could not be said has no count of 言えた" (its comment is reworded); "the system back on Android" › "back at the end of practice shows the list".

(A prototype was made on main fb68b66: lint, the type check and `npx jest` pass, 814 tests against 817 on main (7 added, 10 removed); with `src/Practice.tsx` of main put back, all 7 "(spec 133)" tests fail. The screen was not looked at on a simulator.)

## Decisions for a human

- **R-32 is reworded in a requirements pull request that the owner merges** (this spec does not touch `docs/requirements*.md`). Proposed wording for `docs/requirements.ja.md`:
  `| R-32 | 「言えなかった」を押したら、その問題にとどまらず、すぐ次の問題へ進む。言い直しの画面は出さない。言えなかった問題は回の最後に戻る（最大3回、替えて言うは「もとの文」を添える）。ひと言目モードでは、「言えた」と同じく答えの全体を1.5秒見せてから進む。「聞く」は押したときだけ読む（#549、#389、#337、[決定 005](decisions/005-read-aloud.ja.md)） | 1.0 | 未着手 |`
  and the same in `docs/requirements.md`. The note of 2026-12-22 (line 90, #389) is history and can stay, with a line that #549 replaced the say-again flow.
- **Where it applies: every screen that has 言い直した, which is only `src/Practice.tsx`** (練習する, 型の練習, ひと言目 mode, and the ladder steps 替えて言う, 続きを言う, 場面で言う inside it). 3秒で言える？ (`src/Challenge.tsx`) and the single screens of 続きを言う and 場面で言う never had it (spec 103 kept them out) and do not change.
- **続きを言う and 場面で言う in the ladder also go on at once**, with no examples after a miss (recommended, to match #549 on every step). The examples stay one press away with 例を見る before the mark. The other way is to show the examples after a miss and go on with one 次へ; that keeps a stop that #549 removes.
- **ひと言目 mode: 言えなかった shows the whole answer for 1.5 s with 聞く, then goes on**, as 言えた does (the behaviour before #389). In this mode only the first words are shown before the mark, so going on with nothing shown would leave the learner without the answer. #337 (1.5 s is too short to press 聞く) comes back for misses; the missed phrase returns at the end, where 答えを見る shows it again.
- **What #389 brought and this spec keeps**: 聞く reads only when pressed; one `ng` per miss; a failed save with もう一度 / 次へ.
- **Outside the patch, left for the owner**: `e2e/attempts.yaml` presses 次へ after 言えなかった (line 34, with the comment of #389); with this change there is no 次へ there, so that flow stops. The E2E flows are off the gate (`.koba/verify.sh`); the fix is to remove those two lines, in this pull request or the next. `docs/store-listing.ja.md` (line 45) says the learner can say it once more after 言えなかった; it should be reworded with the R-32 pull request.
