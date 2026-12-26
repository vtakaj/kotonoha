---
id: 150
title: 言えなかった is followed by one short line of encouragement, taken at random from twelve, on the screen that comes next, with no press and no wait added
status: approved              # draft / approved / done (only a human can set approved)
work_item: work-items/150-encouragement-after-missed.md
irreversible: []
issues: [610]
human_check: [on the iOS simulator (an iPhone of 6.1", for example iPhone 14) with the chunk set on, (1) in 練習する, presses 言えなかった and sees the next card at once with one small calm line above it, and no red cross, sound or score; the line stays until the next mark, and 言えた takes it away; (2) presses 言えなかった several times and never sees the same line twice in a row; (3) does the same in 3秒チャレンジ, 続きを言う and 質問に答える; (4) with ひと言目 mode on, sees the answer for the same 1.5 seconds as before, then the next card with the line; (5) with VoiceOver on a device or the simulator, hears the line after 言えなかった; (6) says whether what Decisions for a human leaves to the owner is acceptable (the line 大丈夫、また出てくるからね where the card does not come back, the line on the end screen, the small move of the card when the line appears)]
---

## Purpose

#610: right after 言えなかった the learner is told in a few words that missing is fine and is part of the practice, so that they are not shy to miss. It stays a self-report: no right-or-wrong judgement by the app, no red cross, no buzzer, no score or accuracy taken away, no effect that breaks the flow. 言えなかった still goes on to the next card at once (spec 133), and the missed card still comes back at the end of the round.

Refs #610.

## Before this spec

Nothing. The patch is made on main 6ebfe9b (specs up to 144 merged).

## Scope

- In scope: `src/Practice.tsx`, `src/Challenge.tsx`, `src/ContinueIt.tsx`, `src/SceneSay.tsx`, and the new files `src/useEncouragement.ts`, `src/EncouragementLine.tsx`, `src/useEncouragement.test.tsx`
- Out of scope: every other file, `src/App.tsx` included (it has no 言えなかった of its own). The first-time guide 「6割でいい」 of #610 (only to be considered; see Open questions); what is saved and the order of practice; the timings; `docs/`, `e2e/`. No new dependency

## The change

The change is exactly what `work-items/150-encouragement-after-missed.patch` makes: apply it with `git apply work-items/150-encouragement-after-missed.patch` and change nothing else. Do not run `npm ci` or `npm install`. If the patch does not apply, stop and write a record instead of changing it. In words:

1. **The twelve lines** (`src/useEncouragement.ts`), exactly as #610 writes them: 「いいよ、その調子。詰まるのが練習だよ」「大丈夫、また出てくるからね」「間違えた分だけ、覚えやすくなるよ」「6割言えたら十分だよ」「口を動かした時点で前進だよ」「最初は言えないのが普通だよ」「のびしろ、見つけたね」「次はきっと口から出るよ」「恥ずかしくないよ、ここは練習室だよ」「言えなかったのは、覚えるチャンスだよ」「どんどん間違えていこう」「その一言が、次の一言目になるよ」.
2. **The choice**: `pickEncouragement` takes one at random (`Math.random`) from the lines other than the one shown last on that screen.
3. **When**: each time a screen goes on after 言えなかった, a line is set; each time it goes on after 言えた, the line is taken away. So it stands until the next mark has gone on. Nothing waits for it and nothing is pressed.
4. **Where**: at the top of the middle of the card that comes next (`practice-middle`): a phrase, a swap, a step of 続きを言う or 場面で言う, or a pattern card. When the mark was the last one, on the end screen, under the counts. In ひと言目 mode it comes with the next card, after the 1.5 seconds of the whole answer. When the save fails, it comes when 次へ or a successful もう一度 goes on.
5. **On every screen with 言えなかった**: practice, 3秒チャレンジ, 続きを言う, 場面で言う.
6. **Look** (`src/EncouragementLine.tsx`): small soft text (14, `palette.textSoft`, centred), capped at `MAX_FONT_SCALE`, with no icon, colour or motion.
7. **VoiceOver**: on iOS the line is announced, queued so that it cuts off nothing being read; on Android the text is a polite live region, which iOS does not have.

New tests (14), all in the new file `src/useEncouragement.test.tsx`:

- "the twelve lines of encouragement are those of the issue, as written (spec 150)"
- "a line is taken at random from all of them, and never the line before (spec 150)"
- "practice: 言えなかった goes on at once, with no press and no wait, and a line stands on top of the next card (spec 150)"
- "practice: no line is shown twice in a row, also with 言えた between (spec 150)"
- "practice: after the last mark, a 言えなかった shows its line on the end screen (spec 150)"
- "practice in first-words mode: the line comes with the next card, after the same 1.5 seconds as before (spec 150)"
- "practice: a failed save of 言えなかった shows no line until 次へ goes on (spec 150)"
- "practice: the line shows also on the pattern card, when that is what comes next (spec 150)"
- "practice: on the steps of 続きを言う and 場面で言う, 言えなかった shows a line and 言えた none (spec 150)"
- "3秒チャレンジ: 言えなかった shows a line on the next card and after the last one; 言えた shows none (spec 150)"
- "続きを言う: 言えなかった shows a line on the next card and after the last one (spec 150)"
- "場面で言う: 言えなかった shows a line on the next card and after the last one (spec 150)"
- "the line is small soft text capped at MAX_FONT_SCALE, with nothing to press; VoiceOver is told it, queued (spec 150)"
- "on Android the live region alone reads the line, so it is not read twice (spec 150)"

Changed existing tests: none. Removed existing tests: none.

## Acceptance criteria

| ID | Criterion | How to verify |
|---|---|---|
| AC-1 | The change is the patch | `git apply --check -R work-items/150-encouragement-after-missed.patch` succeeds on the branch, and `git diff origin/main...HEAD -- src` piped to `git patch-id --stable` prints the same id as `git patch-id --stable < work-items/150-encouragement-after-missed.patch` (`0e28b49f24e59e3f1215a84e3cbb029cb573c4e9` when this spec was written) |
| AC-2 | The new tests pass | `npx jest -t "spec 150" > .koba/evidence/150/ac2-full.txt 2>&1` exits 0, then `grep -e '● .*›' -e 'Tests:' .koba/evidence/150/ac2-full.txt > .koba/evidence/150/ac2.txt`; its `Tests:` line shows 14 passed and no `●` line |
| AC-3 | The new tests of the screens fail without the change of the screens, and the evidence names them | Save copies with `mkdir -p .bak/s150` and `command cp -f src/Practice.tsx .bak/s150/Practice.tsx.orig`, and the same for `Challenge.tsx`, `ContinueIt.tsx` and `SceneSay.tsx`; set `B="$(git merge-base origin/main HEAD)"` and put each of the four files back to main with `git show "$B":src/Practice.tsx > src/Practice.tsx` (and so on). The two new modules stay, so that the test file still loads. Then `npx jest -t "spec 150" > .koba/evidence/150/ac3-full.txt 2>&1` and `grep -e '●' -e 'Tests:' .koba/evidence/150/ac3-full.txt > .koba/evidence/150/ac3.txt`. It must show 12 failed and 2 passed, and name each of the new tests of the list above except the first two. Then put the four copies back with `command cp -f`; `git diff "$B" -- src` piped to `git patch-id --stable` must print the id of AC-1 again; append that line to `ac3.txt`. Then remove the copies with `command rm .bak/s150/*.orig && rmdir .bak/s150 .bak`; `git status --short -- . ':!.koba'` must print nothing (after the evidence is committed); `.bak/` is never committed |
| AC-4 | Only the files in Scope change | `git diff --name-only origin/main...HEAD` prints only the files in Scope, `specs/150-encouragement-after-missed.md`, `work-items/150-encouragement-after-missed.md`, `work-items/150-encouragement-after-missed.patch`, and files under `.koba/evidence/150/` |
| AC-5 | The checks pass | `.koba/verify.sh` passes, and its `Tests:` line counts 14 tests more than the same run on `origin/main` (871 against 857 on main 6ebfe9b when this spec was written: 14 added, none changed or removed) |

(A prototype was made on main 6ebfe9b: lint, the type check and `npx jest` pass, 871 tests against 857; with the four screen files put back to main, 12 of the 14 "(spec 150)" tests fail. It was not built or looked at on the simulator: how the line looks, how much the card moves and what VoiceOver says are seen only in the human check.)

## Decisions for a human

- **「大丈夫、また出てくるからね」 where the card does not come back.** All twelve lines are used on every screen, as #610 asks for one at random from them. On 3秒チャレンジ, 続きを言う, 場面で言う, the two steps of the ladder and the third miss of a phrase, the card does not come back. Leaving that line out there would be a small later change (assistant's choice: keep one list).
- **The line on the end screen.** After the last mark there is no next card, so a 言えなかった shows its line on the end screen.
- **Until the next mark, no timer.** The line stays as long as the card is practised.
- **The card moves a little.** The middle of practice is centred, so the card stands lower by about half the height of the line while the line shows. A place that keeps the card still would need reserved space on every card.
- **A scrolled card.** At very large text sizes the middle scrolls; if the learner has scrolled down, the line at its top may be out of sight. The scroll position is not changed.
- **Not twice in a row, per screen.** The last line is remembered while a practice screen is open; a new practice may start with the line the one before ended with.
- **VoiceOver.** The line is queued (`announceForAccessibilityWithOptions`), but the focus moving to the next card may still cut it. Not checked with VoiceOver.

## Open questions

- The first-time guide 「6割でいい、詰まるのが正しい練習」 (#610, to be considered): whether to have it, where and how often. Not part of this spec.
